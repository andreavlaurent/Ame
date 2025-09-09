import Layout from "./Layout.jsx";

import ManagerDashboard from "./ManagerDashboard";

import AgentDashboard from "./AgentDashboard";

import Profile from "./Profile";

import AddAgent from "./AddAgent";

import AdminDashboard from "./AdminDashboard";

import Managers from "./Managers";

import AddManager from "./AddManager";

import Agents from "./Agents";

import ManageTasks from "./ManageTasks";

import AgentTasks from "./AgentTasks";

import { BrowserRouter as Router, Route, Routes, useLocation } from 'react-router-dom';

const PAGES = {
    
    ManagerDashboard: ManagerDashboard,
    
    AgentDashboard: AgentDashboard,
    
    Profile: Profile,
    
    AddAgent: AddAgent,
    
    AdminDashboard: AdminDashboard,
    
    Managers: Managers,
    
    AddManager: AddManager,
    
    Agents: Agents,
    
    ManageTasks: ManageTasks,
    
    AgentTasks: AgentTasks,
    
}

function _getCurrentPage(url) {
    if (url.endsWith('/')) {
        url = url.slice(0, -1);
    }
    let urlLastPart = url.split('/').pop();
    if (urlLastPart.includes('?')) {
        urlLastPart = urlLastPart.split('?')[0];
    }

    const pageName = Object.keys(PAGES).find(page => page.toLowerCase() === urlLastPart.toLowerCase());
    return pageName || Object.keys(PAGES)[0];
}

// Create a wrapper component that uses useLocation inside the Router context
function PagesContent() {
    const location = useLocation();
    const currentPage = _getCurrentPage(location.pathname);
    
    return (
        <Layout currentPageName={currentPage}>
            <Routes>            
                
                    <Route path="/" element={<ManagerDashboard />} />
                
                
                <Route path="/ManagerDashboard" element={<ManagerDashboard />} />
                
                <Route path="/AgentDashboard" element={<AgentDashboard />} />
                
                <Route path="/Profile" element={<Profile />} />
                
                <Route path="/AddAgent" element={<AddAgent />} />
                
                <Route path="/AdminDashboard" element={<AdminDashboard />} />
                
                <Route path="/Managers" element={<Managers />} />
                
                <Route path="/AddManager" element={<AddManager />} />
                
                <Route path="/Agents" element={<Agents />} />
                
                <Route path="/ManageTasks" element={<ManageTasks />} />
                
                <Route path="/AgentTasks" element={<AgentTasks />} />
                
            </Routes>
        </Layout>
    );
}

export default function Pages() {
    return (
        <Router>
            <PagesContent />
        </Router>
    );
}