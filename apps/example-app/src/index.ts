import { add, greet } from '@monorepo/utils';

const result = add(5, 3);
console.log(`5 + 3 = ${result}`);

const greeting = greet('World');
console.log(greeting);
