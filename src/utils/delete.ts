import Node from "../models/Node";

export const deleteChildren = async (parentId: string) => {
  const children = await Node.find({ parentId });
  for (const child of children) {
    await deleteChildren(child.id);
    await Node.findByIdAndDelete(child.id);
  }
};
