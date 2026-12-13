console.log("script.js подключен");

// ===== Данные: 12 товаров витрины — готовы =====
// цена — в тенге
const PRODUCTS = [
  { id: 1, name: "Тетрадь", category: "Канцелярия", price: 450 },
  { id: 2, name: "Сок", category: "Напитки", price: 690 },
  { id: 3, name: "Шоколад", category: "Сладости", price: 820 },
  { id: 4, name: "Ручка", category: "Канцелярия", price: 250 },
  { id: 5, name: "Вода", category: "Напитки", price: 300 },
  { id: 6, name: "Печенье", category: "Сладости", price: 540 },
  { id: 7, name: "Пенал", category: "Канцелярия", price: 1900 },
  { id: 8, name: "Чай", category: "Напитки", price: 1250 },
  { id: 9, name: "Зефир", category: "Сладости", price: 760 },
  { id: 10, name: "Маркер", category: "Канцелярия", price: 380 },
  { id: 11, name: "Кофе", category: "Напитки", price: 2400 },
  { id: 12, name: "Халва", category: "Сладости", price: 990 },
];

// ===== Случайные товары для замеров — готово =====
// одно и то же число seed — одни и те же «случайные» данные
function makeRandom(seed) {
  let x = seed;
  return () => {
    x = (x * 16807) % 2147483647;
    return x / 2147483647;
  };
}

function makeProducts(count, seed) {
  const random = makeRandom(seed);
  const list = [];
  for (let i = 1; i <= count; i++) {
    const price = 1400 + Math.floor(random() * 600);
    const name = `Товар ${i}`;
    list.push({ id: i, name: name, category: "Разное", price: price });
  }
  return list;
}

// ===== Состояние: порядок на витрине =====
const state = { list: [...PRODUCTS] };

// ===== Элементы =====
const statsEl = document.querySelector("#stats");
const methods = document.querySelector("#methods");
const resultEl = document.querySelector("#result");
const rowsEl = document.querySelector("#rows");
const logBody = document.querySelector("#log");
const toast = document.querySelector("#toast");

// ===== Способы сортировки: заполним по шагам =====
const METHOD_NAMES = {
  bubble: "Пузырьком",
  selection: "Выбором",
  insertion: "Вставками",
  builtin: "Встроенный sort",
};
const SORTERS = {};

function selectionSort(input) {
  const list = [...input];
  let comparisons = 0;
  let swaps = 0;

  for (let i = 0; i < list.length - 1; i++) {
    let min = i;

    for (let j = i + 1; j < list.length; j++) {
      comparisons++;
      if (list[j].price < list[min].price) {
        min = j;
      }
    }

    if (min !== i) {
      swap(list, i, min);
      swaps++;
    }
  }

  return { list, comparisons, swaps };
}

SORTERS.selection = selectionSort;

function insertionSort(input) {
  const list = [...input];
  let comparisons = 0;
  let swaps = 0;

  for (let i = 1; i < list.length; i++) {
    let j = i;

    while (j > 0) {
      comparisons++;
      if (list[j - 1].price <= list[j].price) {
        break;
      }
      swap(list, j - 1, j);
      swaps++;
      j--;
    }
  }

  return { list, comparisons, swaps };
}

SORTERS.insertion = insertionSort;

function builtinSort(input) {
  const list = [...input];
  let comparisons = 0;

  list.sort((a, b) => {
    comparisons++;
    return a.price - b.price;
  });

  return { list, comparisons };
}

SORTERS.builtin = builtinSort;

// ===== Вывод: витрина, строка замера, сообщение — готово =====
function formatPrice(price) {
  return `${price} ₸`;
}

function makeRow(cells) {
  const tr = document.createElement("tr");
  cells.forEach((text) => {
    const td = document.createElement("td");
    td.textContent = text;
    tr.append(td);
  });
  return tr;
}

function render() {
  rowsEl.innerHTML = "";
  state.list.forEach((r, i) => {
    const cells = [i + 1, r.name, r.category, formatPrice(r.price)];
    rowsEl.append(makeRow(cells));
  });
}

function showResult(method, label, res) {
  const swaps = res.swaps === undefined ? "—" : res.swaps;
  resultEl.textContent =
    `${METHOD_NAMES[method]}: сравнений ` + `${res.comparisons} · перестановок ${swaps}`;
  logBody.append(makeRow([METHOD_NAMES[method], label, res.comparisons, swaps]));
  console.log(
    `${METHOD_NAMES[method]} (${label}):`,
    `сравнений ${res.comparisons}, перестановок ${swaps}`,
  );
}

let toastTimer = 0;

function showToast(text) {
  toast.textContent = text;
  toast.classList.add("is-visible");
  console.log("Сообщение:", text);
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.classList.remove("is-visible");
  }, 2500);
}

function swap(list, i, j) {
  const temp = list[i];
  list[i] = list[j];
  list[j] = temp;
}

const reverseBtn = document.querySelector("#reverse");

reverseBtn.addEventListener("click", () => {
  const copy = [...state.list];
  let swaps = 0;

  for (let i = 0; i < Math.floor(copy.length / 2); i++) {
    const j = copy.length - 1 - i;
    swap(copy, i, j);
    swaps++;
  }

  state.list = copy;
  resultEl.textContent = `Наоборот: перестановок ${swaps}`;
  render();

  console.log("нажали «Наоборот»");
  console.log(`Наоборот, перестановок: ${swaps}`);
});

function bubbleSort(input) {
  const list = [...input];
  let comparisons = 0;
  let swaps = 0;

  for (let i = 0; i < list.length - 1; i++) {
    let swapped = false;

    for (let j = 0; j < list.length - 1 - i; j++) {
      comparisons++;
      if (list[j].price > list[j + 1].price) {
        swap(list, j, j + 1);
        swaps++;
        swapped = true;
      }
    }

    if (!swapped) {
      break;
    }
  }

  return { list, comparisons, swaps };
}

SORTERS.bubble = bubbleSort;

// ===== Кнопки способов: способ — в data-sort =====
methods.addEventListener("click", (event) => {
  const btn = event.target.closest("[data-sort]");
  if (btn === null) {
    return;
  }
  const method = btn.dataset.sort;
  const sorter = SORTERS[method];
  if (sorter === undefined) {
    showToast(`«${METHOD_NAMES[method]}» пока не написан`);
    return;
  }
  const res = sorter(state.list);
  state.list = res.list;
  showResult(method, `${res.list.length} товаров`, res);
  render();
});

function byCategoryThenPrice(a, b) {
  const byCat = a.category.localeCompare(b.category, "ru");
  if (byCat !== 0) {
    return byCat;
  }
  return a.price - b.price;
}

const categoriesBtn = document.querySelector("#categories");

categoriesBtn.addEventListener("click", () => {
  const list = [...state.list].sort(byCategoryThenPrice);
  state.list = list;
  render();
  console.log("нажали «По отделам»");
  console.log("По отделам: " + list.map((item) => item.name).join(", "));
});

const ORDER = ["bubble", "selection", "insertion", "builtin"];
const benchBtn = document.querySelector("#bench");
const benchOut = document.querySelector("#bench-out");

benchBtn.addEventListener("click", () => {
  const big = makeProducts(1000, 7);
  const parts = [];

  console.log("нажали «1000 случайных»");

  for (const key of ORDER) {
    const res = SORTERS[key](big);
    showResult(key, "1000 случайных", res);
    parts.push(`${METHOD_NAMES[key]} — ${res.comparisons}`);
  }

  if (benchOut !== null) {
    benchOut.textContent = "Сравнений: " + parts.join(", ");
  }
});

function dataKinds(count) {
  const randomList = makeProducts(count, 7);
  const sortedList = [...randomList].sort((a, b) => a.price - b.price);
  const reversedList = [...sortedList].reverse();

  return [
    { key: "random", label: "случайные", items: randomList },
    { key: "sorted", label: "по порядку", items: sortedList },
    { key: "reversed", label: "наоборот", items: reversedList },
  ];
}

const compareBtn = document.querySelector("#compare");
const compareOut = document.querySelector("#compare-out");

compareBtn.addEventListener("click", () => {
  const kinds = dataKinds(200);
  const algoKeys = ["insertion", "selection", "bubble"];
  const bestByKind = {};

  console.log("нажали «Сравнить все»");

  for (const kind of kinds) {
    let bestName = "";
    let bestWork = Infinity;

    for (const key of algoKeys) {
      const res = SORTERS[key](kind.items);
      showResult(key, kind.label, res);

      const work = res.comparisons + (res.swaps ?? 0);
      if (work < bestWork) {
        bestWork = work;
        bestName = METHOD_NAMES[key];
      }
    }

    bestByKind[kind.key] = bestName;
  }

  const summary =
    `Меньше работы: случайные — ${bestByKind.random}, ` +
    `по порядку — ${bestByKind.sorted}, ` +
    `наоборот — ${bestByKind.reversed}`;

  console.log(summary);
  if (compareOut !== null) {
    compareOut.textContent = summary;
  }
});

// ===== Сбросить: исходный порядок =====
document.querySelector("#reset").addEventListener("click", () => {
  state.list = [...PRODUCTS];
  resultEl.textContent = "Исходный порядок";
  render();
});

// ===== Запуск =====
statsEl.textContent = `Товаров: ${PRODUCTS.length}`;
render();
