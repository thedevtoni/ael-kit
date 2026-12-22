// AEL's own spec, abridged: the same content its Workbench shows.
import type { CommandItem, MinimapEntry, TreeNode } from '../src/index.ts';
import type { EntityKind } from '../src/index.ts';

const item = (kind: EntityKind, id: string, title: string): TreeNode => ({
  type: 'item',
  id: `${kind}.${id}`,
  title,
  kind,
});
const run = (id: string, title: string, children: TreeNode[]): TreeNode => ({
  type: 'group',
  id,
  title,
  nested: true,
  children,
});

export const TREE: TreeNode[] = [
  {
    type: 'group',
    id: 'intent',
    title: 'Intent',
    layer: 'intent',
    children: [
      run('intent.req', 'Requirements', [
        item('requirement', 'code_free_comprehension', 'Code-free comprehension'),
        item('requirement', 'extensible_local_schemas', 'Extensible local schemas'),
        item('requirement', 'code_drift_grounding', 'Code drift grounding'),
      ]),
      run('intent.inv', 'Invariants', [
        item('invariant', 'deterministic_check', 'Deterministic check'),
        item('invariant', 'readonly_agents', 'Read-only for agents'),
      ]),
    ],
  },
  {
    type: 'group',
    id: 'architecture',
    title: 'Architecture',
    layer: 'architecture',
    children: [
      run('arch.components', 'Components', [
        item('component', 'ast', 'AEL AST'),
        item('component', 'cli', 'AEL CLI'),
        item('component', 'engine', 'AEL Engine'),
        item('component', 'kcl', 'AEL KCL'),
        item('component', 'model', 'AEL Model'),
        item('component', 'wasm', 'AEL WASM'),
        item('component', 'gix', 'gix'),
        item('component', 'kcl_runtime', 'KCL runtime'),
        item('component', 'ontology', 'Ontology'),
        item('component', 'tree_sitter', 'Tree-sitter'),
      ]),
      run('arch.interfaces', 'Interfaces', [
        item('interface', 'cli_surface', 'CLI'),
        item('interface', 'daemon_http', 'Daemon HTTP'),
        item('interface', 'wasm_wasi', 'WASM WASI'),
      ]),
      run('arch.states', 'States', [
        item('state', 'symbol_index', 'Symbol index'),
        item('state', 'engine_session', 'Engine session'),
        item('state', 'generate_packages', 'Generate packages'),
        item('state', 'semantic_graph', 'Semantic graph'),
      ]),
    ],
  },
  {
    type: 'group',
    id: 'behavior',
    title: 'Behavior',
    layer: 'behavior',
    children: [
      run('beh.ops', 'Operations', [
        item('operation', 'check', 'Check'),
        item('operation', 'contract', 'Edit contract'),
        item('operation', 'pin', 'Pin'),
      ]),
      run('beh.flows', 'Flows', [item('flow', 'edit_loop', 'Edit loop')]),
    ],
  },
  {
    type: 'group',
    id: 'reasoning',
    title: 'Reasoning',
    layer: 'reasoning',
    children: [
      run('rea.dec', 'Decisions', [
        item('decision', 'kcl_as_host', 'KCL as the host language'),
        item('decision', 'syntax_trees_only', 'Syntax trees only'),
      ]),
      run('rea.ass', 'Assumptions', [
        item('assumption', 'agents_read_contracts', 'Agents read contracts'),
      ]),
    ],
  },
];

const flat = (nodes: readonly TreeNode[]): Extract<TreeNode, { type: 'item' }>[] =>
  nodes.flatMap((n) => (n.type === 'item' ? [n, ...flat(n.children ?? [])] : flat(n.children)));

export const ENTITIES = flat(TREE);

export const MINIMAP: MinimapEntry[][] = TREE.flatMap((g) =>
  (g.children ?? []).map((r) =>
    flat(r.children ?? []).map((e, i) => ({
      key: e.id,
      title: e.title,
      kind: e.kind,
      weight: ((e.title.length * 7 + i * 5) % 17) + 1,
    })),
  ),
);

export const RULES = ['arch/forbidden-dep', 'bind/broken-anchor', 'drift/signature'];
