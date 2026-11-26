export const exhibits = [
  ['Colour Strategy','Red and yellow repeat across the fascia, seating and signs, linking different parts of the visit to one visual identity.','A consistent palette makes familiar cues easier to spot from the street and inside.','Give each brand colour a job, such as drawing attention to an entrance or highlighting a decision.'],
  ['Seating Strategy','Booths offer a defined space for groups. Small tables suit individuals or pairs, communal tables can be shared, and stools face the window.','Seat choices support different group sizes, activities and lengths of stay.','Plan seating around what people need to do, from a quick solo meal to a family visit.'],
  ['Signage and Wayfinding','Entrance, exit, ordering and pickup signs mark decisions in the customer’s path. The payment label marks where the transaction happens.','Clear cues let visitors find their next step without asking for directions.','Place a readable sign where someone has to decide which way to go.'],
  ['Kiosk Interaction','A kiosk groups menu items into categories and guides customers through choices and customisations before payment.','A clear sequence helps users know where they are and review what they selected.','Keep the order summary visible and make it easy to change a choice.'],
  ['Packaging Strategy','Fries cartons, hinged boxes, trays and bags repeat visual cues while doing different jobs at the table and on the move.','A recognisable pack can also be easy to hold, carry, open or share.','Prototype packaging with the food inside and test it in the situation where people will use it.'],
  ['Waiting Experience','The pickup counter and status display give order numbers a visible place in the room.','An order number and its status help customers decide whether to stay back or approach the counter.','Give people a clear cue when their next action is ready.'],
  ['Sensory Experience','Kitchen activity, food aromas, conversation and the colours in the dining room combine into a familiar atmosphere.','People experience a space through several senses at once, and the same conditions can feel different as it gets busier.','Record what people see, hear and smell at different times before deciding what to change.'],
  ['Human Movement','The layout places ordering, waiting and seating along different parts of the same floor. Their paths can cross near the entrance and pickup point.','Furniture, displays and signs influence where people pause and whether others can pass.','Sketch routes for different visitors and check where the paths cross or bunch up.']
];

const stages = {
  enter:['Enter',2.91,4.47,'From the entrance, the customer scans for the menu, ordering points and space to move.'],
  menu:['Explore menu',3.1,3.31,'The customer pauses to find the menu and decide how to order.'],
  order:['Order',4.48,1.69,'The kiosk breaks a menu choice into smaller decisions and displays the order summary.'],
  pay:['Pay',4.74,1.63,'The payment prompt and reader move the transaction toward confirmation.'],
  wait:['Wait',3.04,-.65,'The status display allows the customer to check progress from the waiting area.'],
  pickup:['Pick up',4.14,-1.17,'The pickup sign and order number tell the customer where to collect the bag or tray.'],
  seat:['Find a seat',-3.87,.92,'The customer looks for a seat with enough space for their group and tray.'],
  eat:['Eat & socialise',-4.63,.88,'The booth and table provide a shared place to eat and talk.'],
  exit:['Exit',3.02,5.25,'The customer heads back to the doors, passing the entrance route.'],
  find:['Find pickup',3.1,3.31,'The pickup sign helps the delivery partner head toward collection.'],
  verify:['Verify order',4.38,-1.17,'The partner checks the order number against the label before collecting the bag.']
};
export const routes = {
  dine:['enter','menu','order','pay','wait','pickup','seat','eat','exit'],
  takeaway:['enter','order','pay','wait','pickup','exit'],
  delivery:['enter','find','wait','verify','exit']
};
export const getStage = key => stages[key];
export function leg(from,to){
  const start=stages[from].slice(1,3), end=stages[to].slice(1,3);
  const corners={
    'pay:wait':[[4.19,1.12],[3.46,.29]],
    'pickup:seat':[[2.05,-1.12],[.14,-1.15],[-1.22,-1.21],[-3.76,-.95]],
    'eat:exit':[[-3.76,.94],[-3.74,-1], [.08,-1.14],[1.93,1.25],[2.93,3.31]],
    'pickup:exit':[[3.18,-.19],[2.92,3.31]],
    'verify:exit':[[3.18,-.19],[2.92,3.31]]
  };
  return [start,...(corners[from+':'+to]||[]),end];
}
