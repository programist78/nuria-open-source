import { ReactNode } from "react";
import { StyleSheet } from "react-native";
import { View } from "react-native";
import { Text } from "react-native";
import { OptionEnum } from "@/types/coach";

type MarkdownNode = {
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

const parseInlineFormatting = (
  text: string,
  keyPrefix: string = "",
  keyCounterRef: { current: number } = { current: 0 }
): ReactNode[] => {
  if (!text) return [];

  const parts: ReactNode[] = [];
  let currentIndex = 0;
  const textLength = text.length;

  while (currentIndex < textLength) {
    const boldStart = text.indexOf("**", currentIndex);

    if (boldStart !== -1) {
      const boldEnd = text.indexOf("**", boldStart + 2);

      if (boldEnd !== -1) {
        if (boldStart > currentIndex) {
          const beforeText = text.substring(currentIndex, boldStart);
          parts.push(
            ...parseInlineFormatting(beforeText, keyPrefix, keyCounterRef)
          );
        }
        const boldText = text.substring(boldStart + 2, boldEnd);
        const boldKey = `${keyPrefix}bold-${keyCounterRef.current++}`;
        parts.push(
          <Text key={boldKey} style={styles.bold}>
            {parseInlineFormatting(boldText, keyPrefix, keyCounterRef)}
          </Text>
        );
        currentIndex = boldEnd + 2;
        continue;
      } else {
        if (boldStart > currentIndex) {
          const beforeText = text.substring(currentIndex, boldStart);
          parts.push(
            ...parseInlineFormatting(beforeText, keyPrefix, keyCounterRef)
          );
        }
        const textKey = `${keyPrefix}text-${keyCounterRef.current++}`;
        parts.push(<Text key={textKey}>**</Text>);
        currentIndex = boldStart + 2;
        continue;
      }
    }

    let italicStart = -1;

    for (let i = currentIndex; i < textLength; i++) {
      if (text[i] === "*") {
        const isStartOfBold = i + 1 < textLength && text[i + 1] === "*";
        const isEndOfBold = i > 0 && text[i - 1] === "*";

        if (!isStartOfBold && !isEndOfBold) {
          italicStart = i;
          break;
        }
        if (isStartOfBold) {
          i++;
        }
      }
    }

    if (italicStart !== -1) {
      let italicEnd = -1;
      for (let i = italicStart + 1; i < textLength; i++) {
        if (text[i] === "*") {
          const isStartOfBold = i + 1 < textLength && text[i + 1] === "*";
          const isEndOfBold = i > 0 && text[i - 1] === "*";

          if (!isStartOfBold && !isEndOfBold) {
            italicEnd = i;
            break;
          }
          if (isStartOfBold) {
            i++;
          }
        }
      }

      if (italicEnd !== -1) {
        if (italicStart > currentIndex) {
          const beforeText = text.substring(currentIndex, italicStart);
          parts.push(
            ...parseInlineFormatting(beforeText, keyPrefix, keyCounterRef)
          );
        }
        const italicText = text.substring(italicStart + 1, italicEnd);
        const italicKey = `${keyPrefix}italic-${keyCounterRef.current++}`;
        parts.push(
          <Text key={italicKey} style={styles.italic}>
            {parseInlineFormatting(italicText, keyPrefix, keyCounterRef)}
          </Text>
        );
        currentIndex = italicEnd + 1;
        continue;
      } else {
        if (italicStart > currentIndex) {
          const beforeText = text.substring(currentIndex, italicStart);
          parts.push(
            ...parseInlineFormatting(beforeText, keyPrefix, keyCounterRef)
          );
        }
        const textKey = `${keyPrefix}text-${keyCounterRef.current++}`;
        parts.push(<Text key={textKey}>*</Text>);
        currentIndex = italicStart + 1;
        continue;
      }
    }

    const remainingText = text.substring(currentIndex);
    if (remainingText.length > 0) {
      const textKey = `${keyPrefix}text-${keyCounterRef.current++}`;
      parts.push(<Text key={textKey}>{remainingText}</Text>);
    }
    break;
  }

  return parts.length > 0
    ? parts
    : [
        <Text key={`${keyPrefix}text-fallback-${keyCounterRef.current++}`}>
          {text}
        </Text>,
      ];
};

const getColumnFlexValues = (
  feature: OptionEnum | null | undefined,
  columnCount: number
): number[] => {
  if (columnCount === 3) {
    if (feature === OptionEnum.CHOOSE_BEST_PRODUCTS) {
      // 40%, 40%, 20% = flex: 2, flex: 2, flex: 1
      return [2, 2, 1];
    }
    if (feature === OptionEnum.SCAN_FOOD_TOXICITY) {
      // 40%, 20%, 40% = flex: 2, flex: 1, flex: 2
      return [2, 1, 2];
    }
  }
  return new Array(columnCount).fill(1);
};

export const renderMarkdown = (
  nodes: MarkdownNode[],
  baseStyle: any,
  feature?: OptionEnum | null
): ReactNode[] => {
  return nodes.map((node, index) => {
    let element: ReactNode = null;
    const nodeKeyPrefix = `node-${index}-`;
    const keyCounterRef = { current: 0 };

    switch (node.type) {
      case "header1":
        element = (
          <Text key={`h1-${index}`} style={[baseStyle, styles.header1]}>
            {parseInlineFormatting(
              node.content || "",
              `${nodeKeyPrefix}h1-`,
              keyCounterRef
            )}
          </Text>
        );
        break;

      case "header2":
        element = (
          <Text key={`h2-${index}`} style={[baseStyle, styles.header2]}>
            {parseInlineFormatting(
              node.content || "",
              `${nodeKeyPrefix}h2-`,
              keyCounterRef
            )}
          </Text>
        );
        break;

      case "header3":
        element = (
          <Text key={`h3-${index}`} style={[baseStyle, styles.header2]}>
            {parseInlineFormatting(
              node.content || "",
              `${nodeKeyPrefix}h3-`,
              keyCounterRef
            )}
          </Text>
        );
        break;

      case "table":
        const columnCount = node.tableData?.[0]?.length || 0;
        const columnFlexValues = getColumnFlexValues(feature, columnCount);
        element = (
          <View key={`table-${index}`} style={styles.tableContainer}>
            {node.tableData?.map((row, rowIndex) => (
              <View key={`row-${rowIndex}`} style={styles.tableRow}>
                {row.map((cell, cellIndex) => {
                  const cellKeyCounterRef = { current: 0 };
                  return (
                    <View
                      key={`cell-${cellIndex}`}
                      style={[
                        styles.tableCell,
                        { flex: columnFlexValues[cellIndex] || 1 },
                        rowIndex === 0 && styles.tableHeader,
                        cellIndex === row.length - 1 && styles.tableCellLast,
                      ]}
                    >
                      <Text
                        style={[
                          baseStyle,
                          rowIndex === 0 && styles.tableHeaderText,
                        ]}
                      >
                        {parseInlineFormatting(
                          cell,
                          `${nodeKeyPrefix}table-${rowIndex}-${cellIndex}-`,
                          cellKeyCounterRef
                        )}
                      </Text>
                    </View>
                  );
                })}
              </View>
            ))}
          </View>
        );
        break;

      case "bulletList":
        element = (
          <View key={`bullet-${index}`} style={styles.listContainer}>
            {node.listItems?.map((item, itemIndex) => {
              const itemKeyCounterRef = { current: 0 };
              return (
                <View key={`item-${itemIndex}`} style={styles.listItem}>
                  <Text style={[baseStyle, styles.bullet]}>• </Text>
                  <Text style={[baseStyle, styles.listText]}>
                    {parseInlineFormatting(
                      item,
                      `${nodeKeyPrefix}bullet-${itemIndex}-`,
                      itemKeyCounterRef
                    )}
                  </Text>
                </View>
              );
            })}
          </View>
        );
        break;

      case "numberedList":
        element = (
          <View key={`numbered-${index}`} style={styles.listContainer}>
            {node.listItems?.map((item, itemIndex) => {
              const itemKeyCounterRef = { current: 0 };
              return (
                <View key={`item-${itemIndex}`} style={styles.listItem}>
                  <Text style={[baseStyle, styles.number]}>
                    {itemIndex + 1}.{" "}
                  </Text>
                  <Text style={[baseStyle, styles.listText]}>
                    {parseInlineFormatting(
                      item,
                      `${nodeKeyPrefix}numbered-${itemIndex}-`,
                      itemKeyCounterRef
                    )}
                  </Text>
                </View>
              );
            })}
          </View>
        );
        break;

      case "lineBreak":
        element = <Text key={`br-${index}`}>{"\n"}</Text>;
        break;

      case "text":
        element = (
          <Text key={`text-${index}`} style={baseStyle}>
            {parseInlineFormatting(
              node.content || "",
              `${nodeKeyPrefix}text-`,
              keyCounterRef
            )}
          </Text>
        );
        break;

      default:
        element = null;
    }

    if (
      element &&
      index < nodes.length - 1 &&
      nodes[index + 1].type !== "lineBreak"
    ) {
      return <View key={`wrapper-${index}`}>{element}</View>;
    }

    return element;
  });
};

const styles = StyleSheet.create({
  header1: {
    fontSize: 20,
    fontWeight: "700",
    marginTop: 8,
    marginBottom: 4,
    color: "#1E1E1E",
  },
  header2: {
    fontSize: 18,
    fontWeight: "600",
    marginTop: 0,
    marginBottom: 6,
    color: "#1E1E1E",
  },
  bold: {
    fontWeight: "700",
  },
  italic: {
    fontStyle: "italic",
    color: "#14B47F",
  },
  tableContainer: {
    marginVertical: 8,
    borderWidth: 1,
    borderColor: "#14B47F",
    // borderColor: "#E9E8EE",
    borderRadius: 8,
    overflow: "hidden",
  },
  tableRow: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderBottomColor: "#14B47F",
  },
  tableCell: {
    padding: 8,
    borderRightWidth: 1,
    borderRightColor: "#14B47F",
  },
  tableCellLast: {
    borderRightWidth: 0,
  },
  tableHeader: {
    backgroundColor: "#F9FAFB",
  },
  tableHeaderText: {
    fontWeight: "600",
  },
  listContainer: {
    marginVertical: 6,
  },
  listItem: {
    flexDirection: "row",
    marginBottom: 4,
    paddingRight: 8,
  },
  bullet: {
    marginRight: 4,
  },
  number: {
    marginRight: 4,
  },
  listText: {
    flex: 1,
  },
  images: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  image: {
    width: 120,
    height: 80,
    borderRadius: 8,
  },
});
