import React from 'react';
import { ArabicActivityProps } from './types';
import { FarmActivity } from './activities/FarmActivity';
import { LetterCatchActivity } from './activities/LetterCatchActivity';
import { LetterFormsActivity } from './activities/LetterFormsActivity';
import { PhonicsActivity } from './activities/PhonicsActivity';
import { TraceLetterActivity } from './activities/TraceLetterActivity';
import { WordBuilderActivity } from './activities/WordBuilderActivity';

export const ArabicActivity: React.FC<ArabicActivityProps> = (props) => {
  switch (props.plan.kind) {
    case 'farm':
      return <FarmActivity {...props} />;
    case 'catch':
      return <LetterCatchActivity {...props} />;
    case 'trace':
      return <TraceLetterActivity {...props} />;
    case 'forms':
      return <LetterFormsActivity {...props} />;
    case 'builder':
      return <WordBuilderActivity {...props} />;
    case 'phonics':
      return <PhonicsActivity {...props} />;
    default:
      return null;
  }
};
