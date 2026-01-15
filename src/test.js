let i = 1000;
console.log("hihi");
let c = 0;
while (i <= 9999) {
  if ((i + i + 2 + i + 4 + i + 6) % 10 == 0) {
    console.log(i);
  }
  i++;
}
