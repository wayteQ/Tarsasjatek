// Az online játék üzenetközvetítői. Ha saját (ingyenes) közvetítőt használnál, ide írd be:
//   {url: 'wss://SAJAT-CIM:8884/mqtt', username: 'nev', password: 'jelszo'}
// Ezt a fájlt bárki láthatja, aki az oldalt megnyitja, ezért máshol használt jelszót ne írj ide.
window.PALOTA_RELAYS = [
  {url: 'wss://broker.emqx.io:8084/mqtt'},
  {url: 'wss://broker.hivemq.com:8884/mqtt'}
];
