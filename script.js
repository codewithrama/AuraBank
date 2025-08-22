'use strict';

/////////////////////////////////////////////////
/////////////////////////////////////////////////
// BANKIST APP

// Data
const account1 = {
  owner: 'Jonas Schmedtmann',
  movements: [200, 455.23, -306.5, 25000, -642.21, -133.9, 79.97, 1300],
  interestRate: 1.2, // %
  pin: 1111,
  isLoanActive: false,

  movementsDates: [
    '2025-08-16T14:22:37.123Z',
    '2025-06-05T09:11:48.567Z',
    '2025-07-29T20:45:01.432Z',
    '2025-05-17T02:14:59.901Z',
    '2025-08-10T11:36:20.789Z',
    '2025-04-28T23:59:45.210Z',
    '2025-06-21T07:33:12.654Z',
    '2025-08-21T18:25:42.300Z',
  ],
  currency: 'EUR',
  locale: 'pt-PT', // de-DE
};

const account2 = {
  owner: 'Jessica Davis',
  movements: [5000, 3400, -150, -790, -3210, -1000, 8500, -30],
  interestRate: 1.5,
  pin: 2222,
  isLoanActive: false,

  movementsDates: [
    '2019-11-01T13:15:33.035Z',
    '2019-11-30T09:48:16.867Z',
    '2019-12-25T06:04:23.907Z',
    '2020-01-25T14:18:46.235Z',
    '2020-02-05T16:33:06.386Z',
    '2020-04-10T14:43:26.374Z',
    '2020-06-25T18:49:59.371Z',
    '2020-07-26T12:01:20.894Z',
  ],
  currency: 'USD',
  locale: 'en-US',
};

const account3 = {
  owner: 'Steven Thomas Williams',
  movements: [200, -200, 340, -300, -20, 50, 400, -460],
  interestRate: 0.7,
  pin: 3333,
  isLoanActive: false,

  movementsDates: [
    '2019-11-05T08:30:00.000Z',
    '2019-11-20T14:10:00.000Z',
    '2019-12-10T16:45:00.000Z',
    '2020-01-15T11:20:00.000Z',
    '2020-02-01T19:05:00.000Z',
    '2020-03-05T09:50:00.000Z',
    '2020-04-18T21:15:00.000Z',
    '2020-05-22T07:40:00.000Z',
  ],
  currency: 'GBP',
  locale: 'en-GB',
};

const account4 = {
  owner: 'Sarah Smith',
  movements: [430, 1000, 700, 50, 90],
  interestRate: 1,
  pin: 4444,
  isLoanActive: false,

  movementsDates: [
    '2019-12-01T09:30:00.000Z',
    '2020-01-10T10:45:00.000Z',
    '2020-02-15T12:20:00.000Z',
    '2020-03-20T14:05:00.000Z',
    '2020-04-25T16:40:00.000Z',
  ],
  currency: 'INR',
  locale: 'hi-IN',
};

const accounts = [account1, account2, account3, account4];
let currentaccount;

// Elements
const labelWelcome = document.querySelector('.welcome');
const labelDate = document.querySelector('.date');
const labelBalance = document.querySelector('.balance__value');
const labelSumIn = document.querySelector('.summary__value--in');
const labelSumOut = document.querySelector('.summary__value--out');
const labelSumInterest = document.querySelector('.summary__value--interest');
const labelTimer = document.querySelector('.timer');

const containerApp = document.querySelector('.app');
const containerMovements = document.querySelector('.movements');

const btnLogin = document.querySelector('.login__btn');
const btnTransfer = document.querySelector('.form__btn--transfer');
const btnLoan = document.querySelector('.form__btn--loan');
const btnClose = document.querySelector('.form__btn--close');
const btnSort = document.querySelector('.btn--sort');

const inputLoginUsername = document.querySelector('.login__input--user');
const inputLoginPin = document.querySelector('.login__input--pin');
const inputTransferTo = document.querySelector('.form__input--to');
const inputTransferAmount = document.querySelector('.form__input--amount');
const inputLoanAmount = document.querySelector('.form__input--loan-amount');
const inputCloseUsername = document.querySelector('.form__input--user');
const inputClosePin = document.querySelector('.form__input--pin');
const notificationArea = document.querySelector('.notification--area');

let sorted = false;

/////////////////////////////////////////////////
/////////////////////////////////////////////////
// LECTURES

const currencies = new Map([
  ['USD', 'United States dollar'],
  ['EUR', 'Euro'],
  ['GBP', 'Pound sterling'],
]);

const movements = [200, 450, -400, 3000, -650, -130, 70, 1300];
let balance;

const handleNotification = function (typeoferror, msg) {
  setTimeout(() => {
    notificationArea.classList.remove('hidden');
    notificationArea.classList.add(typeoferror);
    notificationArea.textContent = msg;

    setTimeout(() => {
      notificationArea.classList.add('hidden');
      notificationArea.classList.remove(typeoferror);
    }, 3000);
  }, 500);
};

/////////////////////////////////////////////////

const formatDate = function (date, locale) {
  const formatDisplayDate = (date1, date2) =>
    Math.round(Math.abs(date2 - date1) / (1000 * 60 * 60 * 24));

  const formedDate = formatDisplayDate(new Date(), date);
  console.log(formedDate);

  if (formedDate === 0) return 'Today';
  if (formedDate === 1) return 'Yesterday';
  if (formedDate <= 7) return `${formedDate} days ago `;

  // const day = `${date.getDate()}`.padStart(2, 0);
  // const month = `${date.getMonth() + 1}`.padStart(2, 0);
  // const year = date.getFullYear();

  return new Intl.DateTimeFormat(locale).format(date);
};

const currencyFormatter = function (value, curr, locale) {
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency: curr,
  }).format(value);
};

//logout time

let timer;

const logout = function () {
  let time = 600;
  const click = function () {
    let min = String(Math.trunc(time / 60)).padStart(2, 0);
    let sec = String(time % 60).padStart(2, 0);
    labelTimer.textContent = `${min} : ${sec}`;

    if (time === 0) {
      clearInterval(timer);
      containerApp.style.opacity = 0;
    }

    time--;
  };
  click();

  const timer = setInterval(click, 1000);
  return timer;
};

//display

const displayMovements = function (acc, sort) {
  containerMovements.innerHTML = '';

  const objectcopy = currentaccount.movements.map((mov, i) => {
    return {
      movements: mov,
      movementDate: currentaccount.movementsDates.at(i),
    };
  });

  if (sort) {
    objectcopy.sort((a, b) => a.movements - b.movements);
  }

  objectcopy.forEach(function (move, index) {
    const { movements, movementDate } = move;
    const typeofmovements = movements > 0 ? 'deposit' : 'withdrawal';
    const date = new Date(movementDate);
    const dispDate = formatDate(date, acc.locale);
    const html = `<div class="movements__row">
                  <div class="movements__type movements__type--${typeofmovements}">${
      index + 1
    } ${typeofmovements}</div>
                   <div class="movements__date">${dispDate}</div>
                  <div class="movements__value">${currencyFormatter(
                    movements,
                    acc.currency,
                    acc.locale
                  )}</div>
                  </div>`;

    containerMovements.insertAdjacentHTML('afterbegin', html);
  });
};

//computing usernames

const generatingUserName = function (username) {
  username.forEach(function (user) {
    user.uname = user.owner
      .toLowerCase()
      .split(' ')
      .map(name => name[0])
      .join('');
  });
};

generatingUserName(accounts);

const calcBalance = function (acc) {
  acc.movements.reduce((acc, cur) => {
    balance = acc + cur;
    return balance;
  }, 0);
  labelBalance.textContent = `${currencyFormatter(
    balance,
    acc.currency,
    acc.locale
  )}`;
};

const calcSummary = function (currentaccount) {
  const income = currentaccount?.movements
    .filter(mov => mov > 0)
    .reduce((acc, cur) => acc + cur, 0);

  labelSumIn.textContent = `${currencyFormatter(
    income,
    currentaccount.currency,
    currentaccount.locale
  )}`;

  const expense = currentaccount?.movements
    .filter(mov => mov < 0)
    .reduce((acc, cur) => acc + cur, 0);

  labelSumOut.textContent = `${currencyFormatter(
    Math.abs(expense),
    currentaccount.currency,
    currentaccount.locale
  )}`;

  const deposit = currentaccount?.movements
    .filter(mov => mov > 0)
    .map(mov => mov * (currentaccount?.interestRate / 100))
    .reduce((acc, cur) => acc + cur);

  labelSumInterest.textContent = `${currencyFormatter(
    deposit,
    currentaccount.currency,
    currentaccount.locale
  )}`;
};

//login
btnLogin.addEventListener('click', function (e) {
  e.preventDefault();

  const now = new Date();
  const options = {
    day: 'numeric',
    month: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: 'numeric',
  };

  // labelDate.textContent = `${String(now.getDate()).padStart(2, 0)}/${String(
  //   now.getDate() + 1
  // ).padStart(2, 0)}/${now.getFullYear()} , ${String(now.getHours()).padStart(
  //   2,
  //   0
  // )}:${String(now.getMinutes()).padStart(2, 0)}`;

  currentaccount = accounts.find(
    acc => acc.uname === inputLoginUsername.value.toLowerCase()
  );
  if (currentaccount?.pin === Number(inputLoginPin.value)) {
    labelWelcome.textContent = `Welcome Back ${
      currentaccount.owner.split(' ')[0]
    } !`;

    labelDate.textContent = Intl.DateTimeFormat(
      currentaccount.locale,
      options
    ).format(now);

    inputLoginUsername.value = '';
    inputLoginPin.value = '';

    inputLoginPin.blur();

    //functions call
    displayMovements(currentaccount);
    calcBalance(currentaccount);
    calcSummary(currentaccount);

    //style
    containerApp.style.opacity = 100;
    if (timer) clearInterval(timer);
    timer = logout();
  }
});

//Transfar money
btnTransfer.addEventListener('click', function (e) {
  e.preventDefault();
  const transferAmount = Number(inputTransferAmount.value);
  const recieverAcc = accounts.find(
    acc => acc.uname === inputTransferTo.value.toLowerCase()
  );

  if (
    transferAmount < balance &&
    transferAmount > 0 &&
    recieverAcc?.uname !== currentaccount.uname
  ) {
    currentaccount.movements.push(Number(`-${transferAmount}`));
    currentaccount.movementsDates.push(new Date().toISOString());
    recieverAcc.movements.push(Number(transferAmount));
    recieverAcc.movementsDates.push(new Date().toISOString());

    inputTransferAmount.value = '';
    inputTransferTo.value = '';

    handleNotification('success', 'Money  Transferred Successfully !');
    clearInterval(timer);
    timer = logout();

    //functions call
    displayMovements(currentaccount);
    calcBalance(currentaccount);
    calcSummary(currentaccount);
  } else {
    if (
      inputTransferAmount.value < 0 ||
      inputTransferAmount.value === '' ||
      inputTransferTo.value === ''
    ) {
      handleNotification('error', 'Please Enter a valid Details ');
    } else if (recieverAcc.uname === currentaccount.uname)
      handleNotification(
        'error',
        `Receiver should not be ${recieverAcc.owner}`
      );

    // handleNotification('error', 'ooh ! something went wrong');
  }
});

btnLoan.addEventListener('click', function (e) {
  e.preventDefault();
  const requestedLoanAmount = Math.floor(inputLoanAmount.value);
  if (requestedLoanAmount > 0 && currentaccount.isLoanActive === false) {
    const loanEligiblity = currentaccount.movements.some(
      mov => mov >= (10 / 100) * requestedLoanAmount //or you can written like requestedLoanAmount * 0.1
    );

    setTimeout(
      () => {
        currentaccount.movements.push(requestedLoanAmount);
        currentaccount.movementsDates.push(new Date().toISOString());
        inputLoanAmount.value = '';
        currentaccount.isLoanActive = true;

        //functions call
        displayMovements(currentaccount);
        calcBalance(currentaccount);
        calcSummary(currentaccount);
      },

      3000
    );

    handleNotification('success', 'Loan Sanctioned Successfully !');
    clearInterval(timer);
    timer = logout();
  } else {
    inputLoanAmount.value === '' || inputLoanAmount.value < 0
      ? handleNotification('error', 'Please Fill the loan amount')
      : handleNotification('error', 'Existing loan is active');
  }
});

btnClose.addEventListener('click', function (e) {
  e.preventDefault();
  if (
    currentaccount.uname === inputCloseUsername.value &&
    currentaccount.pin === Number(inputClosePin.value)
  ) {
    const index = accounts.findIndex(acc => acc.uname === currentaccount.uname);
    accounts.splice(index, 1);

    containerApp.style.opacity = 0;
  }

  inputCloseUsername.value = inputClosePin.value = '';
  labelWelcome.textContent = 'Log in to get started';
});

btnSort.addEventListener('click', function () {
  displayMovements(currentaccount, !sorted);
  sorted = !sorted;
});

///////////////////////////////////////
