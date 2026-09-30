import { Check } from '@phosphor-icons/react';

export const Icon = ({ as: I, size = 22, ...rest }) => <I className="ic" size={size} aria-hidden="true" {...rest} />;

export function CheckList({ items }) {
  return (
    <ul>
      {items.map(item => <li key={item}><Icon as={Check} size={17} />{item}</li>)}
    </ul>
  );
}
