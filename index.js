const readline = require('node:readline/promises');
const { stdin: input, stdout: output } = require('node:process');

const rl = readline.createInterface({ input, output });

const employees = [];
let nextId = 1;

function printMenu() {
  console.log('\n=== Employee Management Menu ===');
  console.log('1. Add Employee');
  console.log('2. List Employees');
  console.log('3. Search Employee by ID');
  console.log('4. Search Employees by Name');
  console.log('5. Update Employee');
  console.log('6. Delete Employee');
  console.log('7. Exit');
}

async function ask(promptText) {
  const value = await rl.question(promptText);
  return value.trim();
}

async function askNonEmpty(promptText) {
  while (true) {
    const value = await ask(promptText);
    if (value.length > 0) {
      return value;
    }

    console.log('Input cannot be empty. Please try again.');
  }
}

async function askNonNegativeNumber(promptText, allowEmpty = false, fallbackValue = null) {
  while (true) {
    const raw = await ask(promptText);

    if (allowEmpty && raw === '') {
      return fallbackValue;
    }

    const value = Number(raw);
    if (!Number.isNaN(value) && value >= 0) {
      return value;
    }

    console.log('Please enter a valid non-negative number.');
  }
}

async function askEmployeeId() {
  while (true) {
    const raw = await ask('Enter employee ID: ');
    const id = Number.parseInt(raw, 10);

    if (!Number.isNaN(id) && id > 0) {
      return id;
    }

    console.log('Please enter a valid numeric ID.');
  }
}

function printEmployee(employee) {
  console.log('-------------------------------');
  console.log(`ID: ${employee.id}`);
  console.log(`Name: ${employee.name}`);
  console.log(`Department: ${employee.department}`);
  console.log(`Role: ${employee.role}`);
  console.log(`Salary: ${employee.salary}`);
  console.log(`Email: ${employee.email}`);
}

function listEmployees() {
  if (employees.length === 0) {
    console.log('\nNo employees found.');
    return;
  }

  console.log(`\nTotal employees: ${employees.length}`);
  console.table(employees);
}

async function addEmployee() {
  console.log('\nAdd Employee');

  const name = await askNonEmpty('Name: ');
  const department = await askNonEmpty('Department: ');
  const role = await askNonEmpty('Role: ');
  const salary = await askNonNegativeNumber('Salary: ');
  const email = await askNonEmpty('Email: ');

  const employee = {
    id: nextId,
    name,
    department,
    role,
    salary,
    email
  };

  employees.push(employee);
  nextId += 1;

  console.log('\nEmployee added successfully.');
  printEmployee(employee);
}

async function searchEmployeeById() {
  if (employees.length === 0) {
    console.log('\nNo employees available.');
    return;
  }

  const id = await askEmployeeId();
  const employee = employees.find((item) => item.id === id);

  if (!employee) {
    console.log(`\nNo employee found with ID ${id}.`);
    return;
  }

  console.log('\nEmployee found:');
  printEmployee(employee);
}

async function searchEmployeesByName() {
  if (employees.length === 0) {
    console.log('\nNo employees available.');
    return;
  }

  const query = (await askNonEmpty('Enter name keyword: ')).toLowerCase();
  const matches = employees.filter((item) => item.name.toLowerCase().includes(query));

  if (matches.length === 0) {
    console.log(`\nNo employees matched "${query}".`);
    return;
  }

  console.log(`\nFound ${matches.length} matching employee(s):`);
  console.table(matches);
}

async function updateEmployee() {
  if (employees.length === 0) {
    console.log('\nNo employees available.');
    return;
  }

  console.log('\nUpdate Employee');
  const id = await askEmployeeId();
  const employee = employees.find((item) => item.id === id);

  if (!employee) {
    console.log(`\nNo employee found with ID ${id}.`);
    return;
  }

  console.log('Press Enter to keep the current value.');

  const nameInput = await ask(`Name (${employee.name}): `);
  const departmentInput = await ask(`Department (${employee.department}): `);
  const roleInput = await ask(`Role (${employee.role}): `);
  const salaryInput = await askNonNegativeNumber(`Salary (${employee.salary}): `, true, employee.salary);
  const emailInput = await ask(`Email (${employee.email}): `);

  employee.name = nameInput === '' ? employee.name : nameInput;
  employee.department = departmentInput === '' ? employee.department : departmentInput;
  employee.role = roleInput === '' ? employee.role : roleInput;
  employee.salary = salaryInput;
  employee.email = emailInput === '' ? employee.email : emailInput;

  console.log('\nEmployee updated successfully.');
  printEmployee(employee);
}

async function deleteEmployee() {
  if (employees.length === 0) {
    console.log('\nNo employees available.');
    return;
  }

  console.log('\nDelete Employee');
  const id = await askEmployeeId();
  const index = employees.findIndex((item) => item.id === id);

  if (index === -1) {
    console.log(`\nNo employee found with ID ${id}.`);
    return;
  }

  const confirmation = (await ask(`Are you sure you want to delete employee ID ${id}? (y/n): `)).toLowerCase();

  if (confirmation !== 'y') {
    console.log('\nDelete action canceled.');
    return;
  }

  const [removedEmployee] = employees.splice(index, 1);
  console.log(`\nEmployee ${removedEmployee.name} deleted successfully.`);
}

async function main() {
  console.log('Employee Management System (Array-Based Storage)');

  while (true) {
    printMenu();
    const choice = await ask('Choose an option (1-7): ');

    switch (choice) {
      case '1':
        await addEmployee();
        break;
      case '2':
        listEmployees();
        break;
      case '3':
        await searchEmployeeById();
        break;
      case '4':
        await searchEmployeesByName();
        break;
      case '5':
        await updateEmployee();
        break;
      case '6':
        await deleteEmployee();
        break;
      case '7':
        console.log('\nGoodbye!');
        rl.close();
        return;
      default:
        console.log('\nInvalid option. Please choose a number from 1 to 7.');
    }
  }
}

main().catch((error) => {
  console.error('Unexpected error:', error);
  rl.close();
});
