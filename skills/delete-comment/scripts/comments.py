#!/usr/bin/env python3
"""Read-only lexical comment inventory and per-file staged prose ratchet."""

import argparse
from collections import Counter
import json
from pathlib import Path
import re
import subprocess
import sys

try:
    from pygments import __version__ as pygments_version
    from pygments.lexers import get_lexer_for_filename, get_lexer_by_name
    from pygments.token import Comment
    from pygments.util import ClassNotFound
except ImportError:
    print('Missing Pygments: install with python3 -m pip install Pygments', file=sys.stderr)
    sys.exit(2)

EXTENSIONS = {'.go', '.py', '.pyi', '.js', '.jsx', '.mjs', '.cjs', '.ts', '.tsx',
              '.css', '.scss', '.sql', '.sh', '.bash', '.zsh', '.rs', '.c', '.h',
              '.cpp', '.hpp', '.java', '.kt', '.swift', '.rb', '.yaml', '.yml', '.toml',
              '.html', '.htm', '.xml', '.mk'}
DIRECTIVE = re.compile(
    r'(?im)^\s*(?://|/\*+|\*|\#|--|<!--)?\s*('
    r'!|go:|\+build\b|line\s+\d|@(?:ts-|jsx|license|preserve|type\b|typedef\b|param\b|returns?\b|template\b|satisfies\b)|'
    r'(?:eslint|stylelint|prettier|biome|istanbul|c8|v8|coverage|noinspection|nolint|lint|ruff|mypy|pyright|type:\s*ignore|noqa|shellcheck|fmt|region|endregion)\b)')
LEGAL = re.compile(r'(?i)\b(copyright|SPDX-License-Identifier|SPDX-FileCopyrightText|all rights reserved|licensed under)\b')
GENERATED = re.compile(r'(?i)(code generated[^\n]*do not edit|@generated|auto[- ]generated[^\n]*do not edit)')


def git(*args, okay=False):
    result = subprocess.run(['git', *args], capture_output=True)
    if result.returncode and not okay:
        raise ValueError(result.stderr.decode(errors='replace').strip())
    return result


def paths_from(raw):
    return [p.decode('utf-8', 'surrogateescape') for p in raw.split(b'\0') if p]


def protection(path, text, source, end, token, generated):
    if generated:
        return 'generated file'
    if LEGAL.search(text):
        return 'legal notice'
    if token in Comment.Preproc or DIRECTIVE.search(text):
        return 'semantic directive'
    if path.endswith('.sql') and re.match(r'^--\s*(?:name:\s+\w+\s+:(?:one|many|exec|execrows|execresult|copyfrom|batchexec|batchmany|batchone)\b|\+goose\s+\w+\b)', text):
        return 'SQL tooling directive'
    if path.endswith(('.py', '.pyi')) and source.count('\n', 0, end) < 2 and re.match(r'^#.*?coding[:=]\s*[-\w.]+', text):
        return 'Python encoding declaration'
    if Path(path).name.startswith('Dockerfile') and re.match(r'^#\s*(?:syntax|escape|check)=', text):
        return 'Docker parser directive'
    if re.match(r'^/\*+\s*(?:[@#]__(?:PURE|NO_SIDE_EFFECTS)__|@vite-ignore)\s*\*/$', text):
        return 'bundler annotation'
    following = re.sub(r'^[ \t]*(?:\r?\n[ \t]*)?', '', source[end:], count=1)
    if path.endswith(('.js', '.jsx', '.mjs', '.cjs', '.ts', '.tsx')) and text.startswith('/**') and re.match(r'export\s+(?:default\s+)?(?:async\s+)?(?:function|class|const|let|var|interface|type|enum)\b', following):
        return 'public JSDoc documentation'
    if path.endswith('.go'):
        group_start = end - len(text)
        group_end = end
        if text.startswith('//'):
            group_start = source.rfind('\n', 0, group_start) + 1
            while group_start > 0:
                previous_end = group_start - 1
                previous_start = source.rfind('\n', 0, previous_end) + 1
                if not source[previous_start:previous_end].strip().startswith('//'):
                    break
                group_start = previous_start
            while True:
                following_comment = re.match(r'^\r?\n[ \t]*//[^\n]*', source[group_end:])
                if not following_comment:
                    break
                group_end += following_comment.end()
            following = re.sub(r'^\r?\n[ \t]*', '', source[group_end:], count=1)
        group = source[group_start:group_end]
        if re.search(r'(?m)^\s*//\s*Package\s+\w+\b', group) and re.match(r'package\s', following):
            return 'Go package documentation'
        if re.match(r'(?:func\s+(?:\([^\n]*\)\s*)?|type\s+|const\s+|var\s+)[A-Z]\w*\b', following):
            return 'Go exported declaration documentation'
    return ''


def scan(path, raw):
    try:
        source = raw.decode('utf-8')
    except UnicodeDecodeError:
        return None, 'non-UTF-8 file'
    if '\0' in source:
        return None, 'binary file'
    shell_script = re.match(r'^#![^\n]*\b(?:sh|bash|dash|zsh|ksh)(?:[ \r\n]|$)', source)
    filename = Path(path).name
    known_name = filename in {'Makefile', 'GNUmakefile', 'Dockerfile'} or filename.startswith('Dockerfile.')
    if Path(path).suffix not in EXTENSIONS and not known_name and not shell_script:
        return None, 'unsupported extension'
    try:
        lexer = (get_lexer_by_name('bash', stripnl=False, ensurenl=False) if shell_script
                 else get_lexer_for_filename(path, stripnl=False, ensurenl=False))
    except ClassNotFound:
        return None, 'unsupported lexer'
    tokens = list(lexer.get_tokens_unprocessed(source))
    spans = []
    for offset, token, value in tokens:
        if token in Comment and value.strip():
            if token in Comment.Multiline and spans and spans[-1][1] == offset and spans[-1][2] == token:
                spans[-1] = (spans[-1][0], offset + len(value), token)
            else:
                spans.append((offset, offset + len(value), token))
    openapi_header = '/**\n * This file was auto-generated by openapi-typescript.\n * Do not make direct changes to the file.\n */'
    generated = (path.endswith('.d.ts') and source.startswith((openapi_header, openapi_header.replace('\n', '\r\n')))) or any(
        GENERATED.search(source[start:end]) for start, end, _ in spans
    )
    records = []
    comment_mask = [False] * len(source)
    protected_mask = [False] * len(source)
    for start, end, token in spans:
        text = source[start:end].rstrip('\r\n')
        end = start + len(text)
        reason = protection(path, text, source, end, token, generated)
        records.append({'path': path, 'line': source.count('\n', 0, start) + 1,
                        'end_line': source.count('\n', 0, max(start, end - 1)) + 1,
                        'text': text, 'protected': bool(reason), 'reason': reason})
        comment_mask[start:end] = [True] * (end - start)
        if reason:
            protected_mask[start:end] = [True] * (end - start)
    summary = Counter(physical_lines=len(source.splitlines()))
    offset = 0
    for line in source.splitlines(keepends=True):
        indices = [offset + i for i, char in enumerate(line) if not char.isspace()]
        if any(comment_mask[i] for i in indices):
            only = all(comment_mask[i] for i in indices)
            summary['comment_only_lines' if only else 'mixed_lines'] += 1
            if only and not any(protected_mask[i] for i in indices):
                summary['removable_comment_only_lines'] += 1
        offset += len(line)
    return (records, summary), ''


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('command', choices=['estimate', 'inventory', 'check'])
    parser.add_argument('--base', default='HEAD', help='check baseline commit (default HEAD; unborn HEAD is empty)')
    parser.add_argument('--worktree', action='store_true', help='check tracked working files instead of index')
    parser.add_argument('paths', nargs='*', help='Git pathspecs; defaults to all tracked paths')
    args = parser.parse_intermixed_args()
    root = git('rev-parse', '--show-toplevel').stdout.decode().strip()
    import os
    os.chdir(root)
    pathspec = args.paths
    base = None
    baseline_paths = {}
    if args.command == 'check':
        resolved = git('rev-parse', '--verify', args.base + '^{commit}', okay=True)
        if resolved.returncode:
            if args.base != 'HEAD' or git('symbolic-ref', '-q', 'HEAD', okay=True).returncode:
                raise ValueError('Cannot resolve baseline commit: ' + args.base)
        else:
            base = resolved.stdout.decode().strip()
        listing = ['diff', '--name-status', '-z', '--diff-filter=ACMRT', '--find-renames=50%']
        if not args.worktree:
            listing.append('--cached')
        if base:
            listing.append(base)
        elif args.worktree:
            listing = ['ls-files', '-z', '--cached']
        entries = paths_from(git(*listing, '--', *pathspec).stdout)
        if not base and args.worktree:
            paths = entries
        else:
            paths = []
            position = 0
            while position < len(entries):
                status, path = entries[position:position + 2]
                position += 2
                if status.startswith('R'):
                    destination = entries[position]
                    position += 1
                    baseline_paths[destination] = path
                    path = destination
                paths.append(path)
    else:
        paths = paths_from(git('ls-files', '-z', '--cached', '--', *pathspec).stdout)
    result = {'scope': {'source': 'index' if args.command == 'check' and not args.worktree else 'worktree',
                        'base': base, 'files_considered': len(paths), 'files_scanned': 0,
                        'pathspecs': pathspec, 'lexer': 'Pygments', 'lexer_version': pygments_version},
              'summary': dict.fromkeys(['physical_lines', 'comment_only_lines', 'mixed_lines', 'removable_comment_only_lines'], 0),
              'skipped': []}
    comments, violations = [], []
    for path in sorted(set(paths)):
        if args.command == 'check' and not args.worktree:
            metadata = git('ls-files', '-s', '-z', '--', ':(literal)' + path).stdout
            if metadata.startswith((b'120000 ', b'160000 ')):
                result['skipped'].append({'path': path, 'reason': 'symlink or submodule'})
                continue
            raw = git('show', ':' + path).stdout
        else:
            file = Path(path)
            if file.is_symlink() or not file.is_file():
                result['skipped'].append({'path': path, 'reason': 'missing, symlink or submodule'})
                continue
            raw = file.read_bytes()
        scanned, reason = scan(path, raw)
        if scanned is None:
            result['skipped'].append({'path': path, 'reason': reason})
            continue
        records, summary = scanned
        result['scope']['files_scanned'] += 1
        for key, value in summary.items():
            result['summary'][key] += value
        comments.extend(records)
        if args.command == 'check':
            old_path = baseline_paths.get(path, path)
            old = git('show', base + ':' + old_path, okay=True) if base else None
            previous, _ = scan(old_path, old.stdout if old and not old.returncode else b'')
            allowed = Counter(c['text'] for c in previous[0] if not c['protected']) if previous else Counter()
            for record in records:
                if record['protected']:
                    continue
                if allowed[record['text']]:
                    allowed[record['text']] -= 1
                else:
                    violations.append(record)
    if args.command == 'inventory':
        result['comments'] = comments
    if args.command == 'check':
        result['violations'] = violations
    print(json.dumps(result, indent=2, ensure_ascii=True))
    return 1 if violations else 0


if __name__ == '__main__':
    try:
        sys.exit(main())
    except (ValueError, OSError) as error:
        print(str(error), file=sys.stderr)
        sys.exit(2)
