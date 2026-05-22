"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";

type Todo = {
  id: string;
  user_id: string;
  title: string;
  description: string | null;
  is_completed: boolean;
  created_at: string;
};

export default function DashboardPage() {
  const router = useRouter();

  const [todos, setTodos] = useState<Todo[]>([]);
  const [userId, setUserId] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [message, setMessage] = useState("");

  useEffect(() => {
    checkUser();
  }, []);

  async function checkUser() {
    const { data } = await supabase.auth.getUser();

    if (!data.user) {
      router.push("/login");
      return;
    }

    setUserId(data.user.id);
    fetchTodos(data.user.id);
  }

  async function fetchTodos(uid: string) {
    const { data, error } = await supabase
      .from("todos")
      .select("*")
      .eq("user_id", uid)
      .order("created_at", { ascending: false });

    if (error) {
      setMessage(error.message);
      return;
    }

    setTodos(data || []);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setMessage("");

    if (!title.trim()) {
      setMessage("Todo title is required.");
      return;
    }

    if (editingId) {
      const { error } = await supabase
        .from("todos")
        .update({
          title,
          description,
        })
        .eq("id", editingId)
        .eq("user_id", userId);

      if (error) {
        setMessage(error.message);
        return;
      }

      setEditingId(null);
      setMessage("Todo updated successfully.");
    } else {
      const { error } = await supabase
      .from("todos")
      .insert({
        user_id: userId,
        title,
        description,
        is_completed: false,
      })
      .select();

      if (error) {
        setMessage(error.message);
        return;
      }

      setMessage("Todo added successfully.");
    }

    setTitle("");
    setDescription("");
    fetchTodos(userId);
  }

  function startEdit(todo: Todo) {
    setEditingId(todo.id);
    setTitle(todo.title);
    setDescription(todo.description || "");
  }

  async function toggleComplete(todo: Todo) {
    const { error } = await supabase
      .from("todos")
      .update({ is_completed: !todo.is_completed })
      .eq("id", todo.id)
      .eq("user_id", userId);

    if (error) {
      setMessage(error.message);
      return;
    }

    fetchTodos(userId);
  }

  async function deleteTodo(id: string) {
    const confirmDelete = confirm("Are you sure you want to delete this todo?");

    if (!confirmDelete) return;

    const { error } = await supabase
      .from("todos")
      .delete()
      .eq("id", id)
      .eq("user_id", userId);

    if (error) {
      setMessage(error.message);
      return;
    }

    setMessage("Todo deleted successfully.");
    fetchTodos(userId);
  }

  async function logout() {
    await supabase.auth.signOut();
    router.push("/login");
  }

  const filteredTodos = todos.filter((todo) => {
    const matchesSearch =
      todo.title.toLowerCase().includes(search.toLowerCase()) ||
      (todo.description || "").toLowerCase().includes(search.toLowerCase());

    const matchesFilter =
      filter === "all" ||
      (filter === "completed" && todo.is_completed) ||
      (filter === "pending" && !todo.is_completed);

    return matchesSearch && matchesFilter;
  });

  return (
    <main className="min-h-screen text-black bg-gray-100 px-4 py-8">
      <div className="max-w-4xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold">TaskTrack Dashboard</h1>
          <button
            onClick={logout}
            className="bg-red-600 text-white px-4 py-2 rounded-lg"
          >
            Logout
          </button>
        </div>

        {message && (
          <p className="mb-4 bg-white border p-3 rounded-lg text-sm">
            {message}
          </p>
        )}

        <form
          onSubmit={handleSubmit}
          className="bg-white p-6 rounded-2xl shadow mb-6"
        >
          <h2 className="text-xl font-semibold mb-4">
            {editingId ? "Update Todo" : "Add New Todo"}
          </h2>

          <input
            className="w-full border rounded-lg px-3 py-2 mb-3"
            placeholder="Todo title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />

          <textarea
            className="w-full border rounded-lg px-3 py-2 mb-3"
            placeholder="Description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />

          <button className="bg-blue-600 text-white px-4 py-2 rounded-lg">
            {editingId ? "Save Changes" : "Add Todo"}
          </button>
        </form>

        <div className="bg-white p-4 rounded-2xl shadow mb-6 grid grid-cols-1 md:grid-cols-2 gap-3">
          <input
            className="border rounded-lg px-3 py-2"
            placeholder="Search todos..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <select
            className="border rounded-lg px-3 py-2"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          >
            <option value="all">All Todos</option>
            <option value="completed">Completed</option>
            <option value="pending">Pending</option>
          </select>
        </div>

        <div className="space-y-4">
          {filteredTodos.length === 0 ? (
            <p className="text-center text-gray-500">No todos found.</p>
          ) : (
            filteredTodos.map((todo) => (
              <div
                key={todo.id}
                className="bg-white p-5 rounded-2xl shadow flex flex-col md:flex-row md:items-center md:justify-between gap-4"
              >
                <div>
                  <h3
                    className={`text-lg font-semibold ${
                      todo.is_completed ? "line-through text-gray-500" : ""
                    }`}
                  >
                    {todo.title}
                  </h3>
                  <p className="text-gray-600">{todo.description}</p>
                  <p className="text-sm mt-1">
                    Status:{" "}
                    <span
                      className={
                        todo.is_completed ? "text-green-600" : "text-orange-600"
                      }
                    >
                      {todo.is_completed ? "Completed" : "Pending"}
                    </span>
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => toggleComplete(todo)}
                    className="bg-green-600 text-white px-3 py-2 rounded-lg"
                  >
                    {todo.is_completed ? "Undo" : "Complete"}
                  </button>

                  <button
                    onClick={() => startEdit(todo)}
                    className="bg-yellow-500 text-white px-3 py-2 rounded-lg"
                  >
                    Edit
                  </button>

                  <button
                    onClick={() => deleteTodo(todo.id)}
                    className="bg-red-600 text-white px-3 py-2 rounded-lg"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </main>
  );
}