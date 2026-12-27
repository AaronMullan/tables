import { documentToReactComponents } from '@contentful/rich-text-react-renderer';
import type { RichTextField } from '../table/types';

type RichTextProps = {
  richTextObject: RichTextField | undefined;
};

const RichText = ({ richTextObject }: RichTextProps) => {
  if (!richTextObject) return null;
  return <>{documentToReactComponents(richTextObject)}</>;
};

export default RichText;
