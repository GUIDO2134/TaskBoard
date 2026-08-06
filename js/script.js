let tasks = JSON.parse(localStorage.getItem("taskboard") || "[]");
      let dragId = null;

      const defaultTasks = [
        {
          id: 1,
          title: "Diseñar estructura HTML base",
          col: "done",
          date: "20 may",
          due: "2026-05-20",
        },
        {
          id: 2,
          title: "Agregar estilos CSS del tablero",
          col: "done",
          date: "20 may",
          due: "2026-05-20",
        },
        {
          id: 3,
          title: "Implementar drag & drop",
          col: "progress",
          date: "21 may",
          due: "2026-05-21",
        },
        {
          id: 4,
          title: "Guardar datos en localStorage",
          col: "progress",
          date: "21 may",
          due: "2026-05-22",
        },
        {
          id: 5,
          title: "Agregar filtros por estado",
          col: "todo",
          date: "22 may",
          due: "2026-05-25",
        },
        {
          id: 6,
          title: "Hacer responsive para mobile",
          col: "todo",
          date: "23 may",
          due: "2026-05-28",
        },
        {
          id: 7,
          title: "Subir a GitHub Pages",
          col: "todo",
          date: "24 may",
          due: "2026-05-31",
        },
      ];

      if (tasks.length === 0) tasks = defaultTasks;

      function save() {
        localStorage.setItem("taskboard", JSON.stringify(tasks));
      }

      function today() {
        const d = new Date();
        return d.getDate() + " " + d.toLocaleString("es", { month: "short" });
      }

      function addTask() {
        const input = document.getElementById("task-input");
        const col = document.getElementById("col-select").value;
        const due = document.getElementById("due-input").value;
        const title = input.value.trim();
        if (!title) {
          input.focus();
          return;
        }
        const task = { id: Date.now(), title, col, date: today(), due };
        tasks.push(task);
        save();
        render();
        input.value = "";
        document.getElementById("due-input").value = "";
        input.focus();
      }

      function deleteTask(id) {
        tasks = tasks.filter((t) => t.id !== id);
        save();
        render();
      }

      function dueBadge(due, col) {
        if (col === "done")
          return `<span class="card-due upcoming">✓ ${formatDue(due)}</span>`;
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const d = new Date(due + "T00:00:00");
        const diff = Math.round((d - today) / 86400000);
        if (diff < 0) return `<span class="card-due overdue">⚠ vencida</span>`;
        if (diff === 0) return `<span class="card-due today">● hoy</span>`;
        if (diff === 1) return `<span class="card-due today">● mañana</span>`;
        return `<span class="card-due upcoming">◷ ${formatDue(due)}</span>`;
      }

      function formatDue(due) {
        const d = new Date(due + "T00:00:00");
        return d.getDate() + " " + d.toLocaleString("es", { month: "short" });
      }

      function render() {
        ["todo", "progress", "done"].forEach((col) => {
          const container = document.getElementById("cards-" + col);
          const colTasks = tasks.filter((t) => t.col === col);
          container.innerHTML = "";
          colTasks.forEach((t) => {
            const card = document.createElement("div");
            card.className = "card";
            card.draggable = true;
            card.dataset.id = t.id;
            card.innerHTML = `
          <div class="card-top">
            <span class="card-title">${t.title}</span>
            <button class="card-delete" onclick="deleteTask(${t.id})" title="Borrar">×</button>
          </div>
          <div class="card-bottom">
            <span class="card-tag tag-${col}">${col === "todo" ? "Por hacer" : col === "progress" ? "En curso" : "Listo"}</span>
            ${t.due ? dueBadge(t.due, col) : `<span class="card-date">${t.date}</span>`}
          </div>
        `;
            card.addEventListener("dragstart", () => {
              dragId = t.id;
              setTimeout(() => card.classList.add("dragging"), 0);
            });
            card.addEventListener("dragend", () => {
              card.classList.remove("dragging");
              dragId = null;
            });
            container.appendChild(card);
          });

          if (colTasks.length === 0) container.classList.add("is-empty");
          else container.classList.remove("is-empty");

          document.getElementById("count-" + col).textContent = colTasks.length;
        });

        const total = tasks.length;
        const done = tasks.filter((t) => t.col === "done").length;
        document.getElementById("stat-total").textContent = total;
        document.getElementById("stat-done").textContent = done;
        const pct = total ? Math.round((done / total) * 100) : 0;
        document.getElementById("progress-fill").style.width = pct + "%";
        document.getElementById("progress-pct").textContent = pct + "%";
      }

      function onDragOver(e) {
        e.preventDefault();
        e.currentTarget.classList.add("drag-over");
      }

      function onDragLeave(e) {
        e.currentTarget.classList.remove("drag-over");
      }

      function onDrop(e, col) {
        e.preventDefault();
        e.currentTarget.classList.remove("drag-over");
        if (dragId) {
          const task = tasks.find((t) => t.id === dragId);
          if (task) {
            task.col = col;
            save();
            render();
          }
        }
      }

      document.getElementById("task-input").addEventListener("keydown", (e) => {
        if (e.key === "Enter") addTask();
      });

      render();