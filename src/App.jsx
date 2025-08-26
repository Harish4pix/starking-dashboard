import React, { useEffect, useMemo, useState } from "react";
import { createClient } from "@supabase/supabase-js";

/**
 * STARKING – Financial Dashboard (React + Vite + Tailwind)
 *
 * ✅ Hardcoded Login (admin/thorax)
 * ✅ 3D dark Login + Dark Blue 3D Dashboard
 * ✅ Top-left Logout, Top-right New Client
 * ✅ Table: Client Name | Inv Amount | ROI | Date of Inv | Actions
 * ✅ ONLY clicking Client Name opens Details Modal
 * ✅ Details Modal: Client Name, Inv Amount, ROI, Date, Interest Paid, Month (CRUD)
 * ✅ Full CRUD for Clients (edit + delete)
 * ✅ Supabase persistence
 */

const COMPANY_NAME = import.meta.env.VITE_COMPANY_NAME || "STARKING";
const COMPANY_LOGO_URL = import.meta.env.VITE_COMPANY_LOGO_URL || ""; // leave blank if no logo
const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || "https://wfpdnosnfqnpcctjwfkm.supabase.co";
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6IndmcGRub3NuZnFucGNjdGp3ZmttIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTU5MzAxNzEsImV4cCI6MjA3MTUwNjE3MX0.pGZbBhpjUTrFTobwjvtrbz_QsJXsNZX8EicSxd8oNQE";

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

/********************* UI Helpers *********************/
const cn = (...classes) => classes.filter(Boolean).join(" ");

const Modal = ({ open, onClose, title, children, wide }) => {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />
      <div
        className={cn(
          "relative z-10 w-[95%] max-h-[90vh] overflow-auto rounded-2xl p-6 shadow-2xl",
          "bg-gradient-to-br from-slate-800 via-slate-900 to-black text-slate-100 border border-slate-700/40",
          wide ? "max-w-5xl" : "max-w-xl"
        )}
      >
        <div className="flex items-center justify-between gap-4 mb-4">
          <h3 className="text-xl font-semibold tracking-wide">{title}</h3>
          <button
            onClick={onClose}
            className="px-3 py-1 rounded-xl bg-slate-700/60 hover:bg-slate-700 transition"
          >
            ✕
          </button>
        </div>
        {children}
      </div>
    </div>
  );
};

const Label = ({ children }) => (
  <label className="text-sm text-slate-300 mb-1 block">{children}</label>
);

const Input = (props) => (
  <input
    {...props}
    className={cn(
      "w-full rounded-xl bg-slate-800/80 border border-slate-700 px-3 py-2",
      "text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
    )}
  />
);

const DateInput = (props) => <Input type="date" {...props} />;
const NumberInput = (props) => <Input type="number" step="0.01" inputMode="decimal" {...props} />;
const Button = ({ children, className, ...rest }) => (
  <button
    {...rest}
    className={cn(
      "px-4 py-2 rounded-xl font-medium border border-slate-700 shadow-lg",
      "bg-indigo-600/80 hover:bg-indigo-600 text-white",
      className
    )}
  >
    {children}
  </button>
);

/********************* Login Screen *********************/
function LoginScreen({ onLogin }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const submit = (e) => {
    e.preventDefault();
    if (username === "admin" && password === "thorax") {
      onLogin();
    } else {
      setError("Invalid credentials");
    }
  };

  return (
    <div className="min-h-screen w-full relative overflow-hidden">
      {/* 3D dark animated background */}
      <div className="absolute inset-0 bg-black">
        <div
          className="absolute inset-0 opacity-40"
          style={{
            background:
              "radial-gradient(1000px 400px at 20% 30%, #111 10%, #000 60%), radial-gradient(800px 600px at 80% 70%, #0a0a0a 10%, #000 60%)",
          }}
        />
        <div
          className="absolute inset-0 animate-pulse"
          style={{
            background:
              "radial-gradient(600px 300px at 50% 50%, rgba(99,102,241,0.15), transparent 60%)",
          }}
        />
      </div>

      <header className="relative z-10 flex flex-col items-center gap-2 pt-10">
        {COMPANY_LOGO_URL && (
          <img src={COMPANY_LOGO_URL} alt="logo" className="h-14 w-14 object-contain drop-shadow-xl" />
        )}
        <h1 className="text-3xl font-extrabold tracking-widest text-white drop-shadow-[0_0_15px_rgba(99,102,241,0.5)]">
          {COMPANY_NAME}
        </h1>
      </header>

      <div className="relative z-10 min-h-[70vh] flex items-center justify-center p-4">
        <form
          onSubmit={submit}
          className="w-full max-w-md rounded-3xl p-6 shadow-2xl border border-slate-800 bg-gradient-to-br from-slate-900 via-black to-slate-950"
        >
          <h2 className="text-xl font-semibold mb-4 text-white">Login</h2>
          <div className="mb-4">
            <Label>Username</Label>
            <Input value={username} onChange={(e) => setUsername(e.target.value)} placeholder="username" />
          </div>
          <div className="mb-4">
            <Label>Password</Label>
            <Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="passkey" />
          </div>
          {error && <p className="text-red-400 text-sm mb-2">{error}</p>}
          <Button type="submit" className="w-full">Sign In</Button>
        </form>
      </div>
    </div>
  );
}

/********************* New Client Modal *********************/
function NewClientModal({ open, onClose, onCreated }) {
  const [name, setName] = useState("");
  const [invAmount, setInvAmount] = useState("");
  const [roi, setRoi] = useState("");
  const [dateOfInv, setDateOfInv] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const save = async () => {
    setError("");
    if (!name || !invAmount || !roi || !dateOfInv) {
      setError("Please fill all fields");
      return;
    }
    setLoading(true);
    const { data, error: err } = await supabase
      .from("clients")
      .insert({
        name,
        inv_amount: Number(invAmount),
        roi: Number(roi),
        date_of_inv: dateOfInv,
      })
      .select()
      .single();
    setLoading(false);
    if (err) {
      setError(err.message);
    } else {
      onCreated && onCreated(data);
      onClose();
      setName("");
      setInvAmount("");
      setRoi("");
      setDateOfInv("");
    }
  };

  return (
    <Modal open={open} onClose={onClose} title="New Client">
      <div className="grid grid-cols-1 gap-3">
        <div>
          <Label>Client Name</Label>
          <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Tony Stark" />
        </div>
        <div>
          <Label>Investment Amount</Label>
          <NumberInput value={invAmount} onChange={(e) => setInvAmount(e.target.value)} placeholder="500000" />
        </div>
        <div>
          <Label>ROI (%)</Label>
          <NumberInput value={roi} onChange={(e) => setRoi(e.target.value)} placeholder="12" />
        </div>
        <div>
          <Label>Date of Investment</Label>
          <DateInput value={dateOfInv} onChange={(e) => setDateOfInv(e.target.value)} />
        </div>
        {error && <p className="text-red-400 text-sm">{error}</p>}
        <div className="flex justify-end gap-2 mt-2">
          <button onClick={onClose} className="px-4 py-2 rounded-xl border border-slate-700 bg-slate-700/50 hover:bg-slate-700">Cancel</button>
          <Button onClick={save} disabled={loading}>{loading ? "Saving..." : "Save"}</Button>
        </div>
      </div>
    </Modal>
  );
}

/********************* Edit Client Modal *********************/
function EditClientModal({ open, onClose, client, onUpdated }) {
  const [name, setName] = useState(client?.name || "");
  const [invAmount, setInvAmount] = useState(client?.inv_amount ?? "");
  const [roi, setRoi] = useState(client?.roi ?? "");
  const [dateOfInv, setDateOfInv] = useState(client?.date_of_inv || "");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    setName(client?.name || "");
    setInvAmount(client?.inv_amount ?? "");
    setRoi(client?.roi ?? "");
    setDateOfInv(client?.date_of_inv || "");
  }, [client]);

  const save = async () => {
    if (!client) return;
    setLoading(true);
    const { data, error: err } = await supabase
      .from("clients")
      .update({
        name,
        inv_amount: Number(invAmount),
        roi: Number(roi),
        date_of_inv: dateOfInv,
      })
      .eq("id", client.id)
      .select()
      .single();
    setLoading(false);
    if (err) setError(err.message);
    else {
      onUpdated && onUpdated(data);
      onClose();
    }
  };

  return (
    <Modal open={open} onClose={onClose} title="Edit Client">
      <div className="grid grid-cols-1 gap-3">
        <div>
          <Label>Client Name</Label>
          <Input value={name} onChange={(e) => setName(e.target.value)} />
        </div>
        <div>
          <Label>Investment Amount</Label>
          <NumberInput value={invAmount} onChange={(e) => setInvAmount(e.target.value)} />
        </div>
        <div>
          <Label>ROI (%)</Label>
          <NumberInput value={roi} onChange={(e) => setRoi(e.target.value)} />
        </div>
        <div>
          <Label>Date of Investment</Label>
          <DateInput value={dateOfInv} onChange={(e) => setDateOfInv(e.target.value)} />
        </div>
        {error && <p className="text-red-400 text-sm">{error}</p>}
        <div className="flex justify-end gap-2 mt-2">
          <button onClick={onClose} className="px-4 py-2 rounded-xl border border-slate-700 bg-slate-700/50 hover:bg-slate-700">Cancel</button>
          <Button onClick={save} disabled={loading}>{loading ? "Saving..." : "Save"}</Button>
        </div>
      </div>
    </Modal>
  );
}

/********************* Client Details Modal (Monthly Interest CRUD) *********************/
function ClientDetailsModal({ open, onClose, client }) {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [month, setMonth] = useState("");
  const [interestPaid, setInterestPaid] = useState("");
  const [editingId, setEditingId] = useState(null);

  const load = async () => {
    if (!client?.id) return;
    setLoading(true);
    const { data, error: err } = await supabase
      .from("client_details")
      .select("id, month, interest_paid")
      .eq("client_id", client.id)
      .order("id", { ascending: true });
    setLoading(false);
    if (err) setError(err.message);
    else setRows(data || []);
  };

  useEffect(() => {
    if (open) load();
  }, [open, client?.id]);

  const resetForm = () => {
    setMonth("");
    setInterestPaid("");
    setEditingId(null);
  };

  const addOrUpdate = async () => {
    setError("");
    if (!month || !interestPaid) {
      setError("Enter Month and Interest Paid");
      return;
    }
    if (!client?.id) return;

    if (editingId) {
      const { error: err } = await supabase
        .from("client_details")
        .update({ month, interest_paid: Number(interestPaid) })
        .eq("id", editingId);
      if (err) setError(err.message);
      else {
        await load();
        resetForm();
      }
    } else {
      const { error: err } = await supabase
        .from("client_details")
        .insert({ client_id: client.id, month, interest_paid: Number(interestPaid) });
      if (err) setError(err.message);
      else {
        await load();
        resetForm();
      }
    }
  };

  const onEdit = (r) => {
    setEditingId(r.id);
    setMonth(r.month || "");
    setInterestPaid(r.interest_paid ?? "");
  };

  const onDelete = async (id) => {
    if (!confirm("Delete this record?")) return;
    const { error: err } = await supabase.from("client_details").delete().eq("id", id);
    if (err) setError(err.message);
    else load();
  };

  return (
    <Modal open={open} onClose={onClose} title={`Client Details – ${client?.name || ""}`} wide>
      <div className="grid grid-cols-1 gap-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 rounded-2xl bg-slate-800/60 border border-slate-700">
            <p><span className="text-slate-400">Client Name:</span> {client?.name}</p>
            <p><span className="text-slate-400">Investment Amount:</span> {client?.inv_amount}</p>
            <p><span className="text-slate-400">ROI (%):</span> {client?.roi}</p>
            <p><span className="text-slate-400">Date of Investment:</span> {client?.date_of_inv}</p>
          </div>
          <div className="p-4 rounded-2xl bg-slate-800/60 border border-slate-700">
            <h4 className="font-semibold mb-2">Add / Edit Monthly Interest</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <Label>Month</Label>
                <Input value={month} onChange={(e) => setMonth(e.target.value)} placeholder="Jan 2025" />
              </div>
              <div>
                <Label>Interest Paid</Label>
                <NumberInput value={interestPaid} onChange={(e) => setInterestPaid(e.target.value)} placeholder="6000" />
              </div>
            </div>
            {error && <p className="text-red-400 text-sm mt-2">{error}</p>}
            <div className="flex gap-2 justify-end mt-3">
              {editingId && (
                <button
                  onClick={resetForm}
                  className="px-4 py-2 rounded-xl border border-slate-700 bg-slate-700/50 hover:bg-slate-700"
                >
                  Cancel Edit
                </button>
              )}
              <Button onClick={addOrUpdate}>{editingId ? "Update" : "Add"}</Button>
            </div>
          </div>
        </div>

        <div className="overflow-auto rounded-2xl border border-slate-700">
          <table className="min-w-full text-sm">
            <thead className="bg-slate-800/80">
              <tr className="text-left text-slate-300">
                <th className="px-4 py-2">Month</th>
                <th className="px-4 py-2">Interest Paid</th>
                <th className="px-4 py-2">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-700">
              {loading ? (
                <tr><td className="px-4 py-3" colSpan={3}>Loading...</td></tr>
              ) : rows.length === 0 ? (
                <tr><td className="px-4 py-3" colSpan={3}>No records yet.</td></tr>
              ) : (
                rows.map((r) => (
                  <tr key={r.id} className="hover:bg-slate-800/40">
                    <td className="px-4 py-2">{r.month}</td>
                    <td className="px-4 py-2">{r.interest_paid}</td>
                    <td className="px-4 py-2">
                      <div className="flex gap-2">
                        <button
                          onClick={() => onEdit(r)}
                          className="px-3 py-1 rounded-lg border border-slate-700 bg-slate-700/50 hover:bg-slate-700"
                        >Edit</button>
                        <button
                          onClick={() => onDelete(r.id)}
                          className="px-3 py-1 rounded-lg border border-red-700 bg-red-700/70 hover:bg-red-700 text-white"
                        >Delete</button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </Modal>
  );
}

/********************* Dashboard *********************/
function Dashboard() {
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [showNewClient, setShowNewClient] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const [selectedClient, setSelectedClient] = useState(null);
  const [editClient, setEditClient] = useState(null);

  const loadClients = async () => {
    setLoading(true);
    const { data, error: err } = await supabase
      .from("clients")
      .select("id, name, inv_amount, roi, date_of_inv")
      .order("id", { ascending: false });
    setLoading(false);
    if (err) setError(err.message);
    else setClients(data || []);
  };

  useEffect(() => {
    loadClients();
  }, []);

  const onDeleteClient = async (id) => {
    if (!confirm("Delete this client? This will also remove monthly records.")) return;
    const { error: childErr } = await supabase.from("client_details").delete().eq("client_id", id);
    if (childErr) {
      alert(childErr.message);
      return;
    }
    const { error: err } = await supabase.from("clients").delete().eq("id", id);
    if (err) alert(err.message);
    else loadClients();
  };

  const totalInvested = useMemo(() => clients.reduce((sum, c) => sum + (Number(c.inv_amount) || 0), 0), [clients]);

  return (
    <div className="min-h-screen w-full relative overflow-hidden">
      {/* Dark Blue 3D background */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(1000px 500px at 20% 20%, rgba(30,64,175,0.35), transparent 60%)," +
            "radial-gradient(1200px 700px at 80% 80%, rgba(15,23,42,0.7), #020617 70%)",
        }}
      />

      {/* Top header */}
      <header className="relative z-10 flex items-center justify-center py-4">
        <div className="absolute left-4">
          <a
            href="#logout"
            onClick={(e) => {
              e.preventDefault();
              localStorage.removeItem("starking_logged_in");
              window.location.reload();
            }}
            className="px-4 py-2 rounded-xl border border-slate-700 bg-slate-800/70 hover:bg-slate-800 text-white"
          >
            Logout
          </a>
        </div>
        <div className="flex flex-col items-center gap-2">
          {COMPANY_LOGO_URL && (
            <img src={COMPANY_LOGO_URL} alt="logo" className="h-12 w-12 object-contain drop-shadow-xl" />
          )}
          <h1 className="text-2xl font-extrabold tracking-widest text-white drop-shadow-[0_0_15px_rgba(30,58,138,0.6)]">
            {COMPANY_NAME}
          </h1>
        </div>
        <div className="absolute right-4">
          <Button onClick={() => setShowNewClient(true)}>New Client</Button>
        </div>
      </header>

      {/* Content */}
      <main className="relative z-10 p-4 max-w-6xl mx-auto">
        <section className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
          <div className="p-4 rounded-2xl bg-slate-900/70 border border-slate-700 text-white">
            <p className="text-slate-400 text-sm">Total Clients</p>
            <p className="text-2xl font-bold">{clients.length}</p>
          </div>
          <div className="p-4 rounded-2xl bg-slate-900/70 border border-slate-700 text-white">
            <p className="text-slate-400 text-sm">Total Invested</p>
            <p className="text-2xl font-bold">₹ {totalInvested.toLocaleString()}</p>
          </div>
          <div className="p-4 rounded-2xl bg-slate-900/70 border border-slate-700 text-white">
            <p className="text-slate-400 text-sm">Last Updated</p>
            <p className="text-2xl font-bold">{new Date().toLocaleString()}</p>
          </div>
        </section>

        <div className="overflow-auto rounded-2xl border border-slate-700 shadow-xl">
          <table className="min-w-full text-sm text-slate-100">
            <thead className="bg-slate-800/80">
              <tr className="text-left">
                <td className="px-4 py-2 font-semibold">Client Name</td>
                <td className="px-4 py-2 font-semibold">Inv Amount</td>
                <td className="px-4 py-2 font-semibold">ROI (%)</td>
                <td className="px-4 py-2 font-semibold">Date of Inv</td>
                <td className="px-4 py-2 font-semibold">Actions</td>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-700">
              {loading ? (
                <tr><td className="px-4 py-3" colSpan={5}>Loading...</td></tr>
              ) : error ? (
                <tr><td className="px-4 py-3 text-red-400" colSpan={5}>{error}</td></tr>
              ) : clients.length === 0 ? (
                <tr><td className="px-4 py-3" colSpan={5}>No clients yet. Click New Client.</td></tr>
              ) : (
                clients.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-800/40">
                    <td className="px-4 py-2">
                      {/* ONLY Client Name clickable */}
                      <button
                        className="text-indigo-400 hover:text-indigo-300 underline underline-offset-2"
                        onClick={() => {
                          setSelectedClient(c);
                          setShowDetails(true);
                        }}
                      >
                        {c.name}
                      </button>
                    </td>
                    <td className="px-4 py-2">{Number(c.inv_amount).toLocaleString()}</td>
                    <td className="px-4 py-2">{c.roi}</td>
                    <td className="px-4 py-2">{c.date_of_inv}</td>
                    <td className="px-4 py-2">
                      <div className="flex gap-2">
                        <button
                          onClick={() => setEditClient(c)}
                          className="px-3 py-1 rounded-lg border border-slate-700 bg-slate-700/50 hover:bg-slate-700"
                        >Edit</button>
                        <button
                          onClick={() => onDeleteClient(c.id)}
                          className="px-3 py-1 rounded-lg border border-red-700 bg-red-700/70 hover:bg-red-700 text-white"
                        >Delete</button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </main>

      {/* Modals */}
      <NewClientModal
        open={showNewClient}
        onClose={() => setShowNewClient(false)}
        onCreated={() => loadClients()}
      />

      <EditClientModal
        open={!!editClient}
        onClose={() => setEditClient(null)}
        client={editClient}
        onUpdated={() => loadClients()}
      />

      <ClientDetailsModal
        open={showDetails}
        onClose={() => setShowDetails(false)}
        client={selectedClient}
      />
    </div>
  );
}

/********************* Root App *********************/
export default function App() {
  const [loggedIn, setLoggedIn] = useState(() => !!localStorage.getItem("starking_logged_in"));

  const handleLogin = () => {
    localStorage.setItem("starking_logged_in", "1");
    setLoggedIn(true);
  };

  return loggedIn ? <Dashboard /> : <LoginScreen onLogin={handleLogin} />;
}
