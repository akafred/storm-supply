#!/usr/bin/env python3
"""
Extract and analyze agent conversations from Claude Code session logs.

This script parses JSONL session logs and extracts conversation threads
for each agent (identified by working directory), including:
- Text messages and reasoning
- Tool invocations and parameters
- Decision-making patterns
- Conversation flow

Usage:
    ./extract-agent-conversations.py <session-file.jsonl> <output-dir>

Example:
    ./extract-agent-conversations.py session.jsonl analysis/
"""

import json
import sys
import os
from collections import defaultdict
from datetime import datetime

def extract_text_from_content(content):
    """Extract text from message content (can be string or list)."""
    if isinstance(content, str):
        return content
    elif isinstance(content, list):
        texts = []
        for item in content:
            if isinstance(item, dict):
                if item.get('type') == 'text':
                    texts.append(item.get('text', ''))
                elif item.get('type') == 'tool_use':
                    tool_name = item.get('name', 'unknown')
                    texts.append(f"[TOOL: {tool_name}]")
                elif item.get('type') == 'tool_result':
                    texts.append("[TOOL RESULT]")
            elif isinstance(item, str):
                texts.append(item)
        return '\n'.join(texts)
    return ''

def extract_tool_uses(content):
    """Extract tool invocations from assistant message content."""
    if not isinstance(content, list):
        return []

    tools = []
    for item in content:
        if isinstance(item, dict) and item.get('type') == 'tool_use':
            tools.append({
                'name': item.get('name'),
                'input': item.get('input', {}),
                'id': item.get('id')
            })
    return tools

def parse_session_log(filepath):
    """Parse JSONL session log and group by agent (cwd)."""
    agents = defaultdict(list)

    with open(filepath, 'r') as f:
        for line_num, line in enumerate(f, 1):
            line = line.strip()
            if not line:
                continue

            try:
                event = json.loads(line)
                event['_line'] = line_num

                # Group by working directory (agent identifier)
                cwd = event.get('cwd', 'unknown')
                agents[cwd].append(event)

            except json.JSONDecodeError as e:
                print(f"Warning: Parse error at line {line_num}: {e}", file=sys.stderr)

    return dict(agents)

def format_timestamp(ts_str):
    """Format ISO timestamp to readable format."""
    if not ts_str:
        return "unknown"
    try:
        dt = datetime.fromisoformat(ts_str.replace('Z', '+00:00'))
        return dt.strftime('%Y-%m-%d %H:%M:%S')
    except:
        return ts_str

def analyze_agent_conversation(agent_name, events, output_file):
    """Extract and analyze conversation for a single agent."""

    with open(output_file, 'w') as f:
        f.write(f"# Agent Conversation: {agent_name}\n\n")
        f.write(f"**Total Events**: {len(events)}\n\n")

        # Count event types
        type_counts = defaultdict(int)
        for e in events:
            type_counts[e.get('type', 'unknown')] += 1

        f.write(f"**Event Types**:\n")
        for etype, count in sorted(type_counts.items(), key=lambda x: x[1], reverse=True):
            f.write(f"- {etype}: {count}\n")
        f.write(f"\n")

        # Extract conversation thread
        f.write(f"---\n\n## Conversation Thread\n\n")

        message_num = 0
        for event in events:
            event_type = event.get('type')
            timestamp = format_timestamp(event.get('timestamp'))

            if event_type == 'user':
                message_num += 1
                message = event.get('message', {})
                content = message.get('content', '')
                text = extract_text_from_content(content)

                f.write(f"### [{message_num}] USER ({timestamp})\n\n")
                f.write(f"```\n{text}\n```\n\n")

            elif event_type == 'assistant':
                message_num += 1
                message = event.get('message', {})
                content = message.get('content', [])

                # Extract text
                text = extract_text_from_content(content)

                # Extract tools
                tools = extract_tool_uses(content)

                f.write(f"### [{message_num}] ASSISTANT ({timestamp})\n\n")

                if text and text != '[TOOL: ' in text:
                    # Extract actual text (not just tool markers)
                    clean_text = '\n'.join([line for line in text.split('\n') if not line.startswith('[TOOL:')])
                    if clean_text.strip():
                        f.write(f"{clean_text}\n\n")

                if tools:
                    f.write(f"**Tools Used**: {len(tools)}\n\n")
                    for tool in tools:
                        f.write(f"- `{tool['name']}`")
                        # Show key parameters
                        if tool['input']:
                            params = []
                            for key in ['file_path', 'pattern', 'command', 'description']:
                                if key in tool['input']:
                                    val = tool['input'][key]
                                    if isinstance(val, str) and len(val) > 60:
                                        val = val[:60] + '...'
                                    params.append(f"{key}={val}")
                            if params:
                                f.write(f": {', '.join(params)}")
                        f.write(f"\n")
                    f.write(f"\n")

            elif event_type == 'system':
                content = event.get('content', '')
                subtype = event.get('subtype', '')

                if content or subtype:
                    f.write(f"### SYSTEM ({timestamp})\n\n")
                    if subtype:
                        f.write(f"**Subtype**: {subtype}\n\n")
                    if isinstance(content, str) and content:
                        f.write(f"```\n{content[:500]}\n```\n\n")

        # Decision-making analysis
        f.write(f"---\n\n## Decision-Making Analysis\n\n")

        # Extract key decisions from assistant messages
        decisions = []
        for event in events:
            if event.get('type') == 'assistant':
                message = event.get('message', {})
                content = message.get('content', [])
                text = extract_text_from_content(content)

                # Look for decision indicators
                decision_keywords = ['I will', 'Let me', 'First', 'Next', 'Now', 'Going to', 'Strategy', 'Approach', 'Plan']
                for keyword in decision_keywords:
                    if keyword in text:
                        # Extract sentence containing keyword
                        for sentence in text.split('.'):
                            if keyword in sentence:
                                decisions.append(sentence.strip()[:200])
                                break

        if decisions:
            f.write(f"**Key Decision Points** ({len(decisions)} identified):\n\n")
            for i, decision in enumerate(decisions[:20], 1):
                f.write(f"{i}. {decision}\n")
            f.write(f"\n")
        else:
            f.write(f"No explicit decision points found in logged conversation.\n\n")

        # Tool usage patterns
        f.write(f"---\n\n## Tool Usage Patterns\n\n")

        tool_sequence = []
        for event in events:
            if event.get('type') == 'assistant':
                message = event.get('message', {})
                content = message.get('content', [])
                tools = extract_tool_uses(content)
                for tool in tools:
                    tool_sequence.append(tool['name'])

        if tool_sequence:
            f.write(f"**Tool Invocation Sequence** ({len(tool_sequence)} total):\n\n")
            f.write(f"```\n")
            for i, tool in enumerate(tool_sequence[:50], 1):
                f.write(f"{i:3d}. {tool}\n")
            if len(tool_sequence) > 50:
                f.write(f"... {len(tool_sequence) - 50} more\n")
            f.write(f"```\n\n")

            # Tool frequency
            tool_counts = defaultdict(int)
            for tool in tool_sequence:
                tool_counts[tool] += 1

            f.write(f"**Tool Frequency**:\n\n")
            for tool, count in sorted(tool_counts.items(), key=lambda x: x[1], reverse=True):
                f.write(f"- {tool}: {count}\n")
        else:
            f.write(f"No tool usage logged.\n")

def main():
    if len(sys.argv) < 3:
        print("Usage: extract-agent-conversations.py <session-file.jsonl> <output-dir>", file=sys.stderr)
        sys.exit(1)

    session_file = sys.argv[1]
    output_dir = sys.argv[2]

    if not os.path.exists(session_file):
        print(f"Error: Session file not found: {session_file}", file=sys.stderr)
        sys.exit(1)

    # Create output directory
    os.makedirs(output_dir, exist_ok=True)

    print(f"Parsing session log: {session_file}")
    agents = parse_session_log(session_file)

    print(f"Found {len(agents)} working directories\n")

    # Process each agent
    for cwd, events in sorted(agents.items(), key=lambda x: len(x[1]), reverse=True):
        # Identify agent name
        if 'storm-supply-wt1' in cwd:
            agent_name = 'Agent 1 (wt1)'
        elif 'storm-supply-wt2' in cwd:
            agent_name = 'Agent 2 (wt2)'
        elif 'storm-supply-wt3' in cwd:
            agent_name = 'Agent 3 (wt3)'
        else:
            agent_name = f'Other ({os.path.basename(cwd)})'

        output_file = os.path.join(output_dir, f"{agent_name.replace(' ', '-').replace('(', '').replace(')', '')}-conversation.md")

        print(f"Extracting {agent_name}: {len(events)} events -> {output_file}")
        analyze_agent_conversation(agent_name, events, output_file)

    print(f"\nDone! Conversation threads extracted to {output_dir}/")

if __name__ == '__main__':
    main()
