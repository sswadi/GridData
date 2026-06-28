import { DATASET_SIZE } from './constants.js';

const FIRST  = ['Aarav','Ananya','Arjun','Diya','Ishaan','Kavya','Kiran','Meera','Neel','Pooja','Rahul','Riya','Rohan','Sana','Siddharth','Sneha','Tanvi','Varun','Vikram','Zara','Alice','Bob','Carol','David','Eva','Frank','Grace','Hank','Iris','Jack'];
const LAST   = ['Sharma','Verma','Patel','Gupta','Singh','Kumar','Nair','Reddy','Joshi','Mehta','Smith','Johnson','Williams','Brown','Jones','Garcia','Miller','Davis','Wilson','Moore'];
const DEPTS  = ['Engineering','Product','Design','Marketing','Sales','Finance','HR','Operations','Legal','Support'];
const LOCS   = ['Bangalore','Mumbai','Delhi','Hyderabad','Chennai','Pune','Noida','Kolkata','Ahmedabad','Jaipur'];
const STATUS = ['Active','On Leave','Remote','Contract','Probation'];

function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

// Generates a deterministicish large dataset of employees
// Called once on app mount  result is stored in context
export function generateEmployeeData(count = DATASET_SIZE) {
  const rows = [];
  for (let i = 0; i < count; i++) {
    const firstName = pick(FIRST);
    const lastName  = pick(LAST);
    rows.push({
      id:         i + 1,
      name:       `${firstName} ${lastName}`,
      email:      `${firstName.toLowerCase()}.${lastName.toLowerCase()}${i}@acme.io`,
      department: pick(DEPTS),
      location:   pick(LOCS),
      salary:     Math.floor(Math.random() * 160_000) + 40_000,
      age:        Math.floor(Math.random() * 38) + 22,
      experience: Math.floor(Math.random() * 18),
      status:     pick(STATUS),
      score:      Math.floor(Math.random() * 40) + 60,
    });
  }
  return rows;
}
