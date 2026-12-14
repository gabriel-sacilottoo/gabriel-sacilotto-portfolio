const cases = [
  ['Blue sneakers, size 42','The store has blue sneakers in EU 42.','Silent','The results already match. Let the shopper browse without interruption.'],
  ['Ocean Runner, size 42','Only size 41 is available in this model.','Assisted','Keep size 42 fixed. Ask if the shopper wants to see a different model in the same size.'],
  ['Blue shoes for a rainy commute','There are no results for the full phrase.','Full recovery','Look for blue, water-resistant footwear in the catalog. Ask for the shopper’s size before suggesting a pair.']
];
const buttons = document.querySelectorAll('.choices button');
buttons.forEach((button,index)=>button.onclick=()=>{
  buttons.forEach(b=>b.setAttribute('aria-pressed',b===button));
  ['query','native','mode','decision'].forEach((id,i)=>document.getElementById(id).textContent=cases[index][i]);
});
