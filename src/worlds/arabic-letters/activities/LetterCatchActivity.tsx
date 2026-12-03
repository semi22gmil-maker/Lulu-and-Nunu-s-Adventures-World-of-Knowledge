import React from 'react';
import { ArabicActivityProps, ArabicChoiceRound } from '../types';
import { ChoiceOptions } from './ChoiceOptions';

export const LetterCatchActivity: React.FC<ArabicActivityProps> = (props) => {
  const round = props.plan.rounds[props.roundIndex] as ArabicChoiceRound;
  return <ChoiceOptions {...props} round={round} />;
};
