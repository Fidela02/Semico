import { Routes, Route } from "react-router-dom";
import Home from "./pages/Home.jsx";
import Notes from "./pages/Notes.jsx";
import Reflect from "./pages/Reflect.jsx";
import Insights from "./pages/Insights.jsx";
import Account from "./pages/Account.jsx";
import BottomNav from "./components/BottomNav.jsx";

function App() {
  return (
    <div className="app">
      <div className="app-content">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/notes" element={<Notes />} />
          <Route path="/reflect" element={<Reflect />} />
          <Route path="/insights" element={<Insights />} />
          <Route path="/account" element={<Account />} />
        </Routes>
      </div>
      <BottomNav />
    </div>
  );
}

export default App;
