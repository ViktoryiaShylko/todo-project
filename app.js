const state = {
    items: [
      { id: 1, title: "Milk", completed: false },
      { id: 2, title: "Bread", completed: true }
    ],
    inputValue: "",
    search: "",
    userSearch: "",
    filter: "all",
    sortBy: "title-asc"
  };

  const input = document.querySelector("#input");
  const addBtn = document.querySelector("#addBtn");
  const searchInput = document.querySelector("#searchInput");
  const filterSelect = document.querySelector("#filterSelect");
  const sortSelect = document.querySelector("#sortSelect");
  const list = document.querySelector("#list");
  const stats = document.querySelector("#stats");
  const clearSearchBtn = document.querySelector("#clearSearchBtn");
  const clearCompletedBtn = document.querySelector("#clearCompletedBtn");

  const loadBtn = document.querySelector("#loadBtn");
  const usersList = document.querySelector("#usersList");
  const searchUsersInput = document.querySelector("#searchUsersInput");

  let users = [];
  let search = "";

  searchUsersInput.addEventListener("input", (e) => {
    search = e.target.value;
    renderUsers();
  });
  
  function renderUsers() {
    const filteredUsers = users.filter(user =>
      user.name.toLowerCase().includes(search.toLowerCase())
    );
  
    if (filteredUsers.length === 0) {
      usersList.innerHTML = "<li>No users found</li>";
      return;
    }
  
    usersList.innerHTML = filteredUsers.map(user => {
      return `<li>${user.name}</li>`;
    }).join("");
  }

  async function loadUsers() {
    loadBtn.disabled = true;
    loadBtn.textContent = "Loading...";
  
    try {
      const res = await fetch("http://localhost:3000/users");
      const data = await res.json();
  
      users = data;
      renderUsers();
    } catch (e) {
      console.log("error", e);
      usersList.innerHTML = "<li>Error loading users</li>";
    } finally {
      loadBtn.disabled = false;
      loadBtn.textContent = "Load users";
    }
  }

  loadBtn.addEventListener("click", () => {
    loadUsers();
  });

  



  function applySearch(items) {
    return items.filter(item => item.title.toLowerCase().includes(state.search.toLowerCase()));  
  }

  function applyFilter(items) {
    if(state.filter==="all") {
        return items;
    }
    if(state.filter==="active") {
        return items.filter(item => !item.completed);
    }
    if(state.filter==="done") {
        return items.filter(item => item.completed);
    }

    return items;
  }

  function applySort(items) {
    const copiedItems = [...items];
  
    if (state.sortBy === "title-asc") {
      return copiedItems.sort((a, b) => a.title.localeCompare(b.title));
    }
  
    if (state.sortBy === "title-desc") {
      return copiedItems.sort((a, b) => b.title.localeCompare(a.title));
    }
  
    return copiedItems;
  }

  function addItem() {
    const trimmedValue = state.inputValue.trim();
  
    if (!trimmedValue) return;
  
    const newItem = {
      id: Date.now(),
      title: trimmedValue,
      completed: false
    };
  
    state.items = [...state.items, newItem];
    state.inputValue = "";
    saveToLocalStorage();
    render();
  }



  function saveToLocalStorage() {
    localStorage.setItem(
      "todo-items",
      JSON.stringify(state.items)
    );
  }
  function loadFromLocalStorage() {
    const savedItems = localStorage.getItem("todo-items");
  
    if (savedItems) {
      state.items = JSON.parse(savedItems);
    }
  }


  function render() {
    input.value = state.inputValue;
    addBtn.disabled = !state.inputValue.trim();
    clearSearchBtn.disabled = !state.search.trim();
    searchInput.value = state.search;
    filterSelect.value = state.filter;
    sortSelect.value = state.sortBy;

    const hasCompleted = state.items.some(item => item.completed);
    clearCompletedBtn.disabled = !hasCompleted;

    const visibleItems = applySort(
      applyFilter(
        applySearch(state.items)
      )
    );

    const completedCount = state.items.filter(item => item.completed).length;
    const activeCount = state.items.filter(item => !item.completed).length;

    stats.textContent = `${completedCount} completed • ${activeCount} active`;

    if (visibleItems.length === 0) {
        list.innerHTML = state.items.length === 0
          ? "<li>No items</li>"
          : "<li>Nothing matches your search</li>";
        return;
      }

    list.innerHTML = visibleItems.map(item => {
      return `
        <li data-id="${item.id}">
          <span class="${item.completed ? "done" : ""}">
            ${item.title}
          </span>

          <div class="actions">
            <button data-action="toggle">Toggle</button>
            <button data-action="remove">Remove</button>
          </div>
        </li>
      `;
    }).join("");
  }

  input.addEventListener("input", (e) => {
    state.inputValue = e.target.value;
    render();
  });
  
  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      addItem();
    }
  });

  addBtn.addEventListener("click", () => {
    addItem();
  });

  searchInput.addEventListener("input", (e) => {
    state.search = e.target.value;
    render();
  });

  clearSearchBtn.addEventListener("click", () => {
    state.search = "";
    render();
  });

  clearCompletedBtn.addEventListener("click", () => {
    state.items = state.items.filter(item => !item.completed);
    saveToLocalStorage();
    render();
  });

  filterSelect.addEventListener("change", (e) => {
    state.filter = e.target.value;
    render();
  });

  sortSelect.addEventListener("change", (e) => {
    state.sortBy = e.target.value;
    render();
  });

  list.addEventListener("click", (e) => {
    const button = e.target.closest("button");
    if(!button) return;

    const li = e.target.closest("li");
    if(!li) return;

    const id = Number(li.dataset.id);
    const action = button.dataset.action;

    if(action==="toggle") {
        state.items = state.items.map(item => item.id===id
            ? {...item, completed: !item.completed}
            : item
        );
        saveToLocalStorage();
        render();
    }
    if(action==="remove") {
        state.items = state.items.filter(item => item.id !== id);
        saveToLocalStorage();
        render();
    }
  });

  loadFromLocalStorage();
  render();