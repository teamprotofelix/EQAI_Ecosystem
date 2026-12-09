#!/usr/bin/env python3
"""Read-only graph queries. Paths are explanatory, not executable plans."""
import argparse
from collections import Counter, deque
import json
import sys
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]

def query(graph, command, terms=(), include_proposed=False):
    nodes={n['id']:n for n in graph['nodes'] if include_proposed or not n['candidate']}
    edges=[e for e in graph['edges'] if e['source'] in nodes and e['target'] in nodes and (include_proposed or e['verification']!='proposed')]
    adjacency={n:[] for n in nodes}
    for e in edges:
        adjacency[e['source']].append((e['target'],e));adjacency[e['target']].append((e['source'],e))
    def require(n):
        if n not in nodes:raise ValueError(f'Node unavailable in this scope: {n}')
    if command=='stats':
        result={'nodes':len(nodes),'edges':len(edges),'node_kinds':dict(Counter(n['kind'] for n in nodes.values())), 'edge_verification':dict(Counter(e['verification'] for e in edges))}
    elif command=='search':
        term=terms[0].strip().casefold()
        if not term:raise ValueError('Search term must not be empty')
        result=[n for n in nodes.values() if any(term in x.casefold() for x in [n['id'],n['label'],n['label_ko'],*n['aliases']])]
    elif command=='neighbors':
        require(terms[0]);result=[{'node':nodes[n],'edge':e} for n,e in adjacency[terms[0]]]
    elif command=='path':
        start,end=terms;require(start);require(end)
        queue=deque([start]);prev={start:None}
        while queue and end not in prev:
            cur=queue.popleft()
            for n,e in adjacency[cur]:
                if n not in prev:prev[n]=(cur,e);queue.append(n)
        result=[]
        if end in prev:
            cur=end;steps=[]
            while prev[cur] is not None:
                before,e=prev[cur];steps.append({'from':before,'to':cur,'edge':e});cur=before
            result={'nodes':[start]+[s['to'] for s in reversed(steps)],'steps':list(reversed(steps))}
    else:raise ValueError('Unknown command')
    return {'schema_version':'1.0','ecosystem_version':graph['ecosystem_version'],'portal_commit':graph['portal_commit'],'include_proposed':include_proposed,'command':command,'result':result}

def main():
    p=argparse.ArgumentParser(description=__doc__);sub=p.add_subparsers(dest='command',required=True)
    for name,args in [('stats',[]),('search',['term']),('neighbors',['node']),('path',['start','end'])]:
        q=sub.add_parser(name);q.add_argument('--include-proposed',action='store_true')
        for arg in args:q.add_argument(arg)
    a=p.parse_args();terms=tuple(getattr(a,k) for k in {'stats':[],'search':['term'],'neighbors':['node'],'path':['start','end']}[a.command])
    try:result=query(json.loads((ROOT/'graph/graph.json').read_text(encoding='utf-8')),a.command,terms,a.include_proposed)
    except (ValueError,OSError,KeyError) as exc:p.exit(2,f'ERROR: {exc}\n')
    print(json.dumps(result,ensure_ascii=False,indent=2))
if __name__=='__main__':main()
