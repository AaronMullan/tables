import { useStaticQuery, graphql } from 'gatsby';
import type { TableData } from '../components/table/types';

type TablesQuery = {
  allContentfulTable: { nodes: TableData[] };
};

export default function useGetData(): TableData[] {
  const data = useStaticQuery<TablesQuery>(graphql`
    query {
      allContentfulTable {
        nodes {
          id
          title
          isComparison
          footnote {
            raw
          }
          isFootnoteLeftAligned
          isAlternatingColumnsAreGray
          isRegularTableFirstColumnSticky
          columnHeaders {
            cellValueType
            id
            plainText
            richText {
              raw
            }
            comparisonValueDropdownText
            asset {
              url
            }
          }
          rows {
            id
            tableCells {
              id
              cellValueType
              progressBarDenominator
              progressBarNumerator
              progressBarColor
              progressBarAsStars
              richText {
                raw
              }
              plainText
              url
            }
          }
        }
      }
    }
  `);
  return data?.allContentfulTable?.nodes ?? [];
}
