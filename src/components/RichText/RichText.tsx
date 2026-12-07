import * as React from 'react';
import { renderRichText } from 'gatsby-source-contentful/rich-text';
import type { RichTextField } from '../table/types';

type RichTextProps = {
  richTextObject: RichTextField | undefined;
};

const RichText = ({ richTextObject }: RichTextProps) => {
  if (!richTextObject?.raw) return null;
  // The query fetches no embedded references, so pass an empty list.
  return <>{renderRichText({ raw: richTextObject.raw, references: [] })}</>;
};

export default RichText;
