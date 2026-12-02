export type MarkdownNode = {
  type:
    | "text"
    | "bold"
    | "italic"
    | "header1"
    | "header2"
    | "header3"
    | "table"
    | "bulletList"
    | "numberedList"
    | "lineBreak";
  content?: string;
  children?: MarkdownNode[];
  tableData?: string[][];
  listItems?: string[];
};

export const parseMarkdown = (text: string): MarkdownNode[] => {
  if (!text) return [];

  const nodes: MarkdownNode[] = [];
  const lines = text.split("\n");
  let i = 0;

  while (i < lines.length) {
    const line = lines[i].trim();

    if (line.startsWith("# ") && !line.startsWith("## ")) {
      nodes.push({
        type: "header1",
        content: line.substring(2).trim(),
      });
      i++;
      continue;
    }

    if (line.startsWith("## ") && !line.startsWith("### ")) {
      nodes.push({
        type: "header2",
        content: line.substring(3).trim(),
      });
      i++;
      continue;
    }

    if (line.startsWith("### ")) {
      nodes.push({
        type: "header3",
        content: line.substring(4).trim(),
      });
      i++;
      continue;
    }

    if (
      line.includes("|") &&
      line.split("|").filter((c) => c.trim()).length > 1
    ) {
      const tableRows: string[][] = [];
      let j = i;

      while (j < lines.length && lines[j].includes("|")) {
        const row = lines[j]
          .split("|")
          .map((cell) => cell.trim())
          .filter((cell) => cell.length > 0);
        if (row.length > 0 && !row.every((cell) => cell.match(/^[-:]+$/))) {
          tableRows.push(row);
        }
        j++;
      }

      if (tableRows.length > 0) {
        nodes.push({
          type: "table",
          tableData: tableRows,
        });
        i = j;
        continue;
      }
    }

    if (line.match(/^\d+\.\s/)) {
      const listItems: string[] = [];
      let j = i;

      while (j < lines.length && lines[j].trim().match(/^\d+\.\s/)) {
        listItems.push(lines[j].trim().replace(/^\d+\.\s/, ""));
        j++;
      }

      if (listItems.length > 0) {
        nodes.push({
          type: "numberedList",
          listItems,
        });
        i = j;
        continue;
      }
    }

    if (line.startsWith("- ")) {
      const listItems: string[] = [];
      let j = i;

      while (j < lines.length && lines[j].trim().startsWith("- ")) {
        listItems.push(lines[j].trim().substring(2));
        j++;
      }

      if (listItems.length > 0) {
        nodes.push({
          type: "bulletList",
          listItems,
        });
        i = j;
        continue;
      }
    }

    if (line.length > 0) {
      nodes.push({
        type: "text",
        content: line,
      });
    } else {
      nodes.push({
        type: "lineBreak",
      });
    }

    i++;
  }

  return nodes;
};
