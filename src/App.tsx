import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Sidebar } from './components/layout/Sidebar';
import { Navbar } from './components/layout/Navbar';
import { DashboardView } from './components/dashboard/DashboardView';
import { DocumentGenerator } from './components/documents/DocumentGenerator';
import { DocumentPreview } from './components/documents/DocumentPreview';
import { DocumentHistory } from './components/documents/DocumentHistory';
import { ChainedWorkflowModal } from './components/documents/ChainedWorkflowModal';
import { QuickCountView } from './components/calculators/QuickCountView';
import { MasterDataView } from './components/master/MasterDataView';
import { IdleTimeoutModal } from './components/auth/IdleTimeoutModal';
import { LoginPage } from './components/auth/LoginPage';
import { SetupWizard } from './components/onboarding/SetupWizard';
import { VerificationModal } from './components/modals/VerificationModal';
import { useIdleSession } from './utils/sessionTimeout';
import { StorageService } from './utils/storage';
import { SheetsApi } from './utils/sheetsApi';
import {
  CalcPrefillData,
  CompanyProfile,
  Customer,
  DocumentType,
  QuickDocument,
  SyncStatus,
  UserAccount,
  UserRole,
  UserSession,
  Vendor,
} from './types';

export function App() {
  const demoModeEnabled = import.meta.env.VITE_DEMO_MODE === 'true';

  // First-time setup & Auth state
  const [setupCompleted, setSetupCompleted] = useState<boolean>(() => StorageService.isSetupCompleted());
  const [user, setUser] = useState<UserSession | null>(() => StorageService.getActiveSession());
  const isLoggedIn = user !== null;
  const [loginBanner, setLoginBanner] = useState<string>('');

  // App Data State
  const [company, setCompany] = useState<CompanyProfile>(() => StorageService.getCompany());
  const [customers, setCustomers] = useState<Customer[]>(() => StorageService.getCustomers());
  const [vendors, setVendors] = useState<Vendor[]>(() => StorageService.getVendors());
  const [documents, setDocuments] = useState<QuickDocument[]>(() => StorageService.getDocuments());
  const [users, setUsers] = useState<UserAccount[]>(() => StorageService.getUsers());
  const [syncStatus, setSyncStatus] = useState<SyncStatus>(() =>
    StorageService.getSpreadsheetConfig().isConnected ? 'idle' : 'offline'
  );

  // Navigation State
  const [currentView, setCurrentView] = useState<string>('dashboard');
  const [selectedDocType, setSelectedDocType] = useState<DocumentType>('INV');
  const [activeCalcTab, setActiveCalcTab] = useState<string>(() => {
    return localStorage.getItem('quickdocs_calc_tab') || 'quick_all';
  });

  // Role-filtered documents (Admin sees all; Karyawan sees only own documents)
  const visibleDocuments = useMemo(() => {
    if (!user) return [];
    if (user.role === 'admin') return documents;
    return documents.filter((d) => d.createdBy === user.username);
  }, [documents, user]);

  const [activeDocument, setActiveDocument] = useState<QuickDocument | null>(() => {
    const session = StorageService.getActiveSession();
    if (!session) return null;
    const docs = StorageService.getDocuments();
    const filtered = session.role === 'admin' ? docs : docs.filter((d) => d.createdBy === session.username);
    return filtered.length > 0 ? filtered[0] : null;
  });

  // Edit Document, Chained Workflow & QuickCount Prefill
  const [editingDocument, setEditingDocument] = useState<QuickDocument | null>(null);
  const [isChainedModalOpen, setIsChainedModalOpen] = useState<boolean>(false);
  const [chainedSourceDoc, setChainedSourceDoc] = useState<QuickDocument | null>(null);
  const [prefillCalcData, setPrefillCalcData] = useState<CalcPrefillData | null>(null);

  // Verification Modal (works both logged-in and publicly via QR link)
  const [isVerifyModalOpen, setIsVerifyModalOpen] = useState<boolean>(false);
  const [verifyDoc, setVerifyDoc] = useState<QuickDocument | null>(null);

  // Mobile Sidebar
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState<boolean>(false);

  // Sync from Google Sheets helper
  const syncFromSheets = useCallback(async (role?: UserRole) => {
    const config = StorageService.getSpreadsheetConfig();
    if (!config.isConnected || !config.sheetAppUrl) {
      setSyncStatus('offline');
      return;
    }

    setSyncStatus('syncing');
    const pull = await SheetsApi.pullAll(config.sheetAppUrl, role || 'karyawan');
    if (!pull.success) {
      setSyncStatus('error');
      return;
    }

    if (pull.company) {
      setCompany(pull.company);
      StorageService.saveCompany(pull.company);
    }
    if (Array.isArray(pull.customers)) {
      setCustomers(pull.customers);
      StorageService.saveCustomers(pull.customers);
    }
    if (Array.isArray(pull.vendors)) {
      setVendors(pull.vendors);
      StorageService.saveVendors(pull.vendors);
    }
    if (Array.isArray(pull.documents)) {
      setDocuments(pull.documents);
      StorageService.saveDocuments(pull.documents);
    }
    if (Array.isArray(pull.users)) {
      setUsers(pull.users);
      StorageService.saveUsers(pull.users);
    }
    StorageService.saveSpreadsheetConfig({
      ...config,
      lastSynced: new Date().toISOString(),
    });
    setSyncStatus('synced');
  }, []);

  // Push helper to keep optimistic local updates responsive
  const pushToSheets = useCallback(async (fn: (url: string) => Promise<unknown>) => {
    const config = StorageService.getSpreadsheetConfig();
    if (!config.isConnected || !config.sheetAppUrl) return;
    setSyncStatus('syncing');
    try {
      await fn(config.sheetAppUrl);
      setSyncStatus('synced');
    } catch {
      setSyncStatus('error');
    }
  }, []);

  // Idle session timeout hook (15 minutes)
  const handleSessionExpired = useCallback(() => {
    StorageService.clearSession();
    setUser(null);
    setCurrentView('dashboard');
    setChainedSourceDoc(null);
    setEditingDocument(null);
  }, []);

  const { showWarning, secondsRemaining, extendSession } = useIdleSession(
    handleSessionExpired,
    isLoggedIn
  );

  // Handle deep-links on initial load: #connect=<base64> and #verify-<hash>
  useEffect(() => {
    const hash = window.location.hash;
    if (!hash) return;

    if (hash.startsWith('#connect=')) {
      const encoded = hash.replace('#connect=', '');
      try {
        const decodedUrl = atob(encoded).trim();
        if (decodedUrl.startsWith('http')) {
          (async () => {
            const test = await SheetsApi.testConnection(decodedUrl);
            if (test.success) {
              StorageService.saveSpreadsheetConfig({
                sheetAppUrl: decodedUrl,
                isConnected: true,
                lastSynced: new Date().toISOString(),
              });
              StorageService.markSetupCompleted();
              setSetupCompleted(true);
              await syncFromSheets('karyawan');
              setLoginBanner(
                'Berhasil terhubung ke Database Google Sheets tim! Silakan masuk dengan akun Anda.'
              );
            }
            window.history.replaceState(null, '', window.location.pathname + window.location.search);
          })();
        }
      } catch {
        // ignore invalid base64 hash
      }
      return;
    }

    if (hash.startsWith('#verify-')) {
      const vHash = hash.replace('#verify-', '');
      const localDoc = documents.find((d) => d.verificationHash === vHash);
      if (localDoc) {
        setVerifyDoc(localDoc);
        setIsVerifyModalOpen(true);
      } else {
        const config = StorageService.getSpreadsheetConfig();
        if (config.isConnected && config.sheetAppUrl) {
          SheetsApi.verifyDocumentPublic(config.sheetAppUrl, vHash).then((remoteDoc) => {
            if (remoteDoc) {
              setVerifyDoc(remoteDoc);
              setIsVerifyModalOpen(true);
            }
          });
        }
      }
    }
  }, [documents, syncFromSheets]);

  const handleLogin = async (session: UserSession) => {
    StorageService.saveSession(session);
    setUser(session);
    setLoginBanner('');
    setCurrentView('dashboard');
    setChainedSourceDoc(null);
    setEditingDocument(null);
    setPrefillCalcData(null);

    const docs = StorageService.getDocuments();
    const filtered = session.role === 'admin' ? docs : docs.filter((d) => d.createdBy === session.username);
    setActiveDocument(filtered.length > 0 ? filtered[0] : null);
    extendSession();

    await syncFromSheets(session.role);
  };

  const handleLogout = () => {
    StorageService.clearSession();
    setUser(null);
    setCurrentView('dashboard');
    setChainedSourceDoc(null);
    setEditingDocument(null);
    setPrefillCalcData(null);
  };

  const handleCompleteSetup = (payload: {
    company: CompanyProfile;
    adminSession: UserSession | null;
    includeSampleData: boolean;
    pulledFromSheets?: boolean;
  }) => {
    setCompany(StorageService.getCompany());
    setCustomers(StorageService.getCustomers());
    setVendors(StorageService.getVendors());
    setDocuments(StorageService.getDocuments());
    setUsers(StorageService.getUsers());
    setSetupCompleted(true);
    setSyncStatus(StorageService.getSpreadsheetConfig().isConnected ? 'synced' : 'offline');

    if (payload.adminSession) {
      setUser(payload.adminSession);
      setCurrentView('dashboard');
      extendSession();
    } else if (payload.pulledFromSheets) {
      setLoginBanner('Database perusahaan berhasil disinkronkan! Silakan masuk dengan akun Anda.');
    }
  };

  const handleEnterDemoMode = async () => {
    const demoSession = await StorageService.initializeDemoSandbox();
    setCompany(StorageService.getCompany());
    setCustomers(StorageService.getCustomers());
    setVendors(StorageService.getVendors());
    setDocuments(StorageService.getDocuments());
    setUsers(StorageService.getUsers());
    setSetupCompleted(true);
    setUser(demoSession);
    setCurrentView('dashboard');
    extendSession();
  };

  // Navigation router
  const handleNavigate = (view: string, docType?: DocumentType) => {
    if (docType) {
      setSelectedDocType(docType);
    }
    if (view !== 'generator') {
      setEditingDocument(null);
    }
    setCurrentView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavigateCalc = (tab: string) => {
    setActiveCalcTab(tab);
    localStorage.setItem('quickdocs_calc_tab', tab);
    setCurrentView('calculators');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Document actions
  const handleSaveDocument = (doc: QuickDocument) => {
    if (editingDocument) {
      StorageService.updateDocument(doc);
      setDocuments(StorageService.getDocuments());
      setActiveDocument(doc);
      setEditingDocument(null);
      setCurrentView('preview');
      pushToSheets((url) => SheetsApi.upsertDocument(url, doc));
      return;
    }

    StorageService.addDocument(doc);

    // Auto-settle chained source document (DO -> INV or INV -> KW)
    if (doc.sourceDocId) {
      const currentDocs = StorageService.getDocuments();
      const source = currentDocs.find((d) => d.id === doc.sourceDocId);
      if (source && source.status !== 'settled' && source.status !== 'voided') {
        const settledSource: QuickDocument = { ...source, status: 'settled' };
        StorageService.updateDocument(settledSource);
        pushToSheets((url) => SheetsApi.upsertDocument(url, settledSource));
      }
    }

    setDocuments(StorageService.getDocuments());
    setActiveDocument(doc);
    setChainedSourceDoc(null);
    setPrefillCalcData(null);
    setCurrentView('preview');

    pushToSheets((url) => SheetsApi.upsertDocument(url, doc));

    import('canvas-confetti')
      .then(({ default: confetti }) => {
        confetti({
          particleCount: 80,
          spread: 60,
          origin: { y: 0.7 },
          colors: ['#F43F85', '#FEEF72', '#C1E788', '#B8D8F8'],
        });
      })
      .catch(() => {
        // ignore
      });
  };

  const handleUpdateDocument = (doc: QuickDocument) => {
    StorageService.updateDocument(doc);
    setDocuments(StorageService.getDocuments());
    if (activeDocument?.id === doc.id) {
      setActiveDocument(doc);
    }
    pushToSheets((url) => SheetsApi.upsertDocument(url, doc));
  };

  const handleDeleteDocument = (id: string) => {
    StorageService.deleteDocument(id);
    const remaining = StorageService.getDocuments();
    setDocuments(remaining);
    if (activeDocument?.id === id) {
      setActiveDocument(remaining.length > 0 ? remaining[0] : null);
    }
    pushToSheets((url) => SheetsApi.deleteDocument(url, id));
  };

  const handleSelectDocument = (doc: QuickDocument) => {
    setActiveDocument(doc);
    setCurrentView('preview');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleEditDocument = (doc: QuickDocument) => {
    setChainedSourceDoc(null);
    setPrefillCalcData(null);
    setEditingDocument(doc);
    setSelectedDocType(doc.docType);
    setCurrentView('generator');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Chained workflow triggers
  const handleSelectChainedSource = (sourceDoc: QuickDocument, targetDocType: DocumentType) => {
    setEditingDocument(null);
    setPrefillCalcData(null);
    setChainedSourceDoc(sourceDoc);
    setSelectedDocType(targetDocType);
    setCurrentView('generator');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleContinueChainedFromPreview = (sourceDoc: QuickDocument) => {
    const targetType: DocumentType = sourceDoc.docType === 'DO' ? 'INV' : 'KW';
    handleSelectChainedSource(sourceDoc, targetType);
  };

  // Master Data handlers
  const handleSaveCustomer = (cust: Customer) => {
    const exists = customers.some((c) => c.id === cust.id);
    const updated = exists
      ? customers.map((c) => (c.id === cust.id ? cust : c))
      : [cust, ...customers];
    setCustomers(updated);
    StorageService.saveCustomers(updated);
    pushToSheets((url) => SheetsApi.upsertCustomer(url, cust));
  };

  const handleDeleteCustomer = (id: string) => {
    const updated = customers.filter((c) => c.id !== id);
    setCustomers(updated);
    StorageService.saveCustomers(updated);
    pushToSheets((url) => SheetsApi.deleteCustomer(url, id));
  };

  const handleSaveVendor = (vend: Vendor) => {
    const exists = vendors.some((v) => v.id === vend.id);
    const updated = exists
      ? vendors.map((v) => (v.id === vend.id ? vend : v))
      : [vend, ...vendors];
    setVendors(updated);
    StorageService.saveVendors(updated);
    pushToSheets((url) => SheetsApi.upsertVendor(url, vend));
  };

  const handleDeleteVendor = (id: string) => {
    const updated = vendors.filter((v) => v.id !== id);
    setVendors(updated);
    StorageService.saveVendors(updated);
    pushToSheets((url) => SheetsApi.deleteVendor(url, id));
  };

  const handleSaveCompany = (comp: CompanyProfile) => {
    setCompany(comp);
    StorageService.saveCompany(comp);
    pushToSheets((url) => SheetsApi.saveCompany(url, comp));
  };

  const handleSaveUser = (userAcc: UserAccount) => {
    const exists = users.some((u) => u.id === userAcc.id);
    const updated = exists
      ? users.map((u) => (u.id === userAcc.id ? userAcc : u))
      : [userAcc, ...users];
    setUsers(updated);
    StorageService.saveUsers(updated);
    pushToSheets((url) => SheetsApi.upsertUser(url, userAcc));
  };

  const handleDeleteUser = (id: string) => {
    const updated = users.filter((u) => u.id !== id);
    setUsers(updated);
    StorageService.saveUsers(updated);
    pushToSheets((url) => SheetsApi.deleteUser(url, id));
  };

  const handleOpenVerification = (hash: string) => {
    const found = documents.find((d) => d.verificationHash === hash) || activeDocument;
    setVerifyDoc(found);
    setIsVerifyModalOpen(true);
  };

  // Pre-auth Views (Setup Wizard or LoginPage + Public Verification Modal)
  if (!isLoggedIn || !user) {
    return (
      <>
        {!setupCompleted ? (
          <SetupWizard
            onCompleteSetup={handleCompleteSetup}
            onEnterDemoMode={handleEnterDemoMode}
            demoModeEnabled={demoModeEnabled}
          />
        ) : (
          <LoginPage
            onLogin={handleLogin}
            initialBanner={loginBanner}
            onSpreadsheetConnected={() => syncFromSheets('karyawan')}
            onOpenSetupWizard={() => setSetupCompleted(false)}
            onEnterDemoMode={handleEnterDemoMode}
            demoModeEnabled={demoModeEnabled}
          />
        )}

        <VerificationModal
          isOpen={isVerifyModalOpen}
          onClose={() => setIsVerifyModalOpen(false)}
          document={verifyDoc}
        />
      </>
    );
  }

  const isSheetConnected = StorageService.getSpreadsheetConfig().isConnected;

  return (
    <div className="min-h-screen bg-[#F3F4F8] flex">
      {/* Sidebar Navigation */}
      <Sidebar
        currentView={currentView}
        selectedDocType={selectedDocType}
        activeCalcTab={activeCalcTab}
        onNavigate={handleNavigate}
        onNavigateCalc={handleNavigateCalc}
        user={user}
        onLogout={handleLogout}
        isOpenMobile={isMobileSidebarOpen}
        onCloseMobile={() => setIsMobileSidebarOpen(false)}
      />

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-72 flex flex-col min-w-0">
        {/* Top Navbar */}
        <Navbar
          onOpenMobileSidebar={() => setIsMobileSidebarOpen(true)}
          user={user}
          documents={visibleDocuments}
          secondsRemaining={secondsRemaining}
          onExtendSession={extendSession}
          onSelectDocument={handleSelectDocument}
          onNavigate={handleNavigate}
          syncStatus={syncStatus}
          isSheetConnected={isSheetConnected}
          onSyncNow={() => syncFromSheets(user.role)}
        />

        {/* Content View Router */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {currentView === 'dashboard' && (
            <DashboardView
              user={user}
              company={company}
              documents={visibleDocuments}
              onNavigate={handleNavigate}
              onSelectDocument={handleSelectDocument}
              onOpenChainedModal={() => setIsChainedModalOpen(true)}
            />
          )}

          {currentView === 'generator' && (
            <DocumentGenerator
              initialDocType={selectedDocType}
              user={user}
              company={company}
              customers={customers}
              vendors={vendors}
              onSaveDocument={handleSaveDocument}
              onOpenChainedModal={() => setIsChainedModalOpen(true)}
              chainedSourceDoc={chainedSourceDoc}
              onClearChainedSource={() => setChainedSourceDoc(null)}
              editingDocument={editingDocument}
              onCancelEdit={() => {
                setEditingDocument(null);
                setCurrentView('history');
              }}
              prefillCalcData={prefillCalcData}
              onClearPrefillCalc={() => setPrefillCalcData(null)}
            />
          )}

          {currentView === 'preview' && activeDocument && (
            <DocumentPreview
              document={activeDocument}
              onBack={() => handleNavigate('dashboard')}
              onEditDocument={handleEditDocument}
              onContinueChained={handleContinueChainedFromPreview}
              onOpenVerification={handleOpenVerification}
            />
          )}

          {currentView === 'history' && (
            <DocumentHistory
              documents={visibleDocuments}
              user={user}
              onSelectDocument={handleSelectDocument}
              onEditDocument={handleEditDocument}
              onDeleteDocument={handleDeleteDocument}
              onUpdateDocument={handleUpdateDocument}
              onNavigateToCreate={() => {
                setEditingDocument(null);
                handleNavigate('generator', 'INV');
              }}
            />
          )}

          {currentView === 'calculators' && (
            <QuickCountView
              activeTab={activeCalcTab}
              onTabChange={(tab) => {
                setActiveCalcTab(tab);
                localStorage.setItem('quickdocs_calc_tab', tab);
              }}
              onNavigateToInvoiceWithData={(data) => {
                setEditingDocument(null);
                setChainedSourceDoc(null);
                setPrefillCalcData(data);
                handleNavigate('generator', 'INV');
              }}
            />
          )}

          {(currentView === 'master_customers' ||
            currentView === 'master_vendors' ||
            currentView === 'master_company' ||
            currentView === 'master_users') && (
            <MasterDataView
              initialTab={
                currentView === 'master_vendors'
                  ? 'vendors'
                  : currentView === 'master_company'
                  ? 'company'
                  : currentView === 'master_users' && user.role === 'admin'
                  ? 'users'
                  : 'customers'
              }
              user={user}
              customers={customers}
              vendors={vendors}
              company={company}
              users={users}
              onSaveCustomer={handleSaveCustomer}
              onDeleteCustomer={handleDeleteCustomer}
              onSaveVendor={handleSaveVendor}
              onDeleteVendor={handleDeleteVendor}
              onSaveCompany={handleSaveCompany}
              onSaveUser={handleSaveUser}
              onDeleteUser={handleDeleteUser}
              onSyncNow={() => syncFromSheets(user.role)}
              syncStatus={syncStatus}
            />
          )}
        </main>
      </div>

      {/* Chained Workflow Modal */}
      <ChainedWorkflowModal
        isOpen={isChainedModalOpen}
        onClose={() => setIsChainedModalOpen(false)}
        documents={visibleDocuments}
        onSelectChainedSource={handleSelectChainedSource}
      />

      {/* Verification Certificate Modal */}
      <VerificationModal
        isOpen={isVerifyModalOpen}
        onClose={() => setIsVerifyModalOpen(false)}
        document={verifyDoc}
      />

      {/* 15-Minute Idle Session Warning Modal */}
      <IdleTimeoutModal
        isOpen={showWarning}
        secondsRemaining={secondsRemaining}
        onExtend={extendSession}
        onLogout={handleLogout}
      />
    </div>
  );
}

export default App;
