import Node, { INode } from "../models/Node";

export const buildTree = (nodes: INode[]) => {
  const tree: any[] = [];
  const map: { [key: string]: any } = {};

  nodes.forEach((node) => {
    map[node.id] = { ...node.toObject(), children: [] };
  });

  nodes.forEach((node) => {
    if (node.parentId) {
      if (map[node.parentId.toString()]) {
        map[node.parentId.toString()].children.push(map[node.id]);
      }
    } else {
      tree.push(map[node.id]);
    }
  });

  return tree;
};
