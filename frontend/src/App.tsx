import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { ExpenseProvider } from './contexts/ExpenseContext';
import { BudgetProvider } from './contexts/BudgetContext';
import { CurrencyProvider } from './contexts/CurrencyContext';
import { MessageProvider } from './contexts/MessageContext';
import SplashScreen from './screens/SplashScreen';
import LoginScreen from './screens/LoginScreen';
import RegisterScreen from './screens/RegisterScreen';
import ForgotPasswordScreen from './screens/ForgotPasswordScreen';
import ResetPasswordScreen from './screens/ResetPasswordScreen';
import GoogleCallbackScreen from './screens/GoogleCallbackScreen';
import HomeScreen from './screens/HomeScreen';
import ExpensesScreen from './screens/ExpensesScreen';
import AddEditExpenseScreen from './screens/AddEditExpenseScreen';
import BudgetsScreen from './screens/BudgetsScreen';
import AddEditBudgetScreen from './screens/AddEditBudgetScreen';
import StatisticsScreen from './screens/StatisticsScreen';
import SettingsScreen from './screens/SettingsScreen';
import MessagesScreen from './screens/MessagesScreen';
import AdminScreen from './screens/AdminScreen';
import './App.css';

const PrivateRoute: React.FC<{ children: React.ReactElement }> = ({ children }) => {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return <SplashScreen />;
  }

  return isAuthenticated ? children : <Navigate to="/login" />;
};

const App: React.FC = () => {
  return (
    <CurrencyProvider>
      <AuthProvider>
        <MessageProvider>
          <BudgetProvider>
            <ExpenseProvider>
            <Router>
            <Routes>
            <Route path="/" element={<SplashScreen />} />
            <Route path="/login" element={<LoginScreen />} />
            <Route path="/register" element={<RegisterScreen />} />
            <Route path="/forgot-password" element={<ForgotPasswordScreen />} />
            <Route path="/reset-password" element={<ResetPasswordScreen />} />
            <Route path="/auth/google/callback" element={<GoogleCallbackScreen />} />
            <Route
              path="/home"
              element={
                <PrivateRoute>
                  <HomeScreen />
                </PrivateRoute>
              }
            />
            <Route
              path="/expenses"
              element={
                <PrivateRoute>
                  <ExpensesScreen />
                </PrivateRoute>
              }
            />
            <Route
              path="/expenses/add"
              element={
                <PrivateRoute>
                  <AddEditExpenseScreen />
                </PrivateRoute>
              }
            />
            <Route
              path="/expenses/edit/:id"
              element={
                <PrivateRoute>
                  <AddEditExpenseScreen />
                </PrivateRoute>
              }
            />
            <Route
              path="/statistics"
              element={
                <PrivateRoute>
                  <StatisticsScreen />
                </PrivateRoute>
              }
            />
            <Route
              path="/budgets"
              element={
                <PrivateRoute>
                  <BudgetsScreen />
                </PrivateRoute>
              }
            />
            <Route
              path="/budgets/add"
              element={
                <PrivateRoute>
                  <AddEditBudgetScreen />
                </PrivateRoute>
              }
            />
            <Route
              path="/budgets/edit/:id"
              element={
                <PrivateRoute>
                  <AddEditBudgetScreen />
                </PrivateRoute>
              }
            />
            <Route
              path="/settings"
              element={
                <PrivateRoute>
                  <SettingsScreen />
                </PrivateRoute>
              }
            />
            <Route
              path="/messages"
              element={
                <PrivateRoute>
                  <MessagesScreen />
                </PrivateRoute>
              }
            />
            <Route
              path="/admin"
              element={
                <PrivateRoute>
                  <AdminScreen />
                </PrivateRoute>
              }
            />
            <Route path="*" element={<Navigate to="/" />} />
            </Routes>
            </Router>
          </ExpenseProvider>
          </BudgetProvider>
        </MessageProvider>
      </AuthProvider>
    </CurrencyProvider>
  );
};

export default App;
