import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { PROJECTS_DATA, type ProjectItem } from '../data/projects';
import { BOTS_DATA, type BotItem } from '../data/bots';
import { PHOTO_URL } from '../config/profile';
import {
  fetchBots,
  fetchProjects,
  fetchSiteSettings,
  type SiteSettings,
} from '../services/dataService';

interface DataContextValue {
  projects: ProjectItem[];
  bots: BotItem[];
  siteSettings: SiteSettings;
  refreshData: () => Promise<void>;
}

const DataContext = createContext<DataContextValue | null>(null);

export function DataProvider({ children }: { children: ReactNode }) {
  const [projects, setProjects] = useState<ProjectItem[]>(PROJECTS_DATA);
  const [bots, setBots] = useState<BotItem[]>(BOTS_DATA);
  const [siteSettings, setSiteSettings] = useState<SiteSettings>({
    photoUrl: PHOTO_URL,
    brandLogo: 'Mirziyo OS',
  });

  const refreshData = useCallback(async () => {
    try {
      const [nextProjects, nextBots, nextSettings] = await Promise.all([
        fetchProjects(),
        fetchBots(),
        fetchSiteSettings(),
      ]);
      setProjects(nextProjects);
      setBots(nextBots);
      setSiteSettings(nextSettings);
    } catch {
      // Keep current fallback data on transient fetch error
    }
  }, []);

  useEffect(() => {
    void refreshData();
  }, [refreshData]);

  const value = useMemo<DataContextValue>(
    () => ({ projects, bots, siteSettings, refreshData }),
    [projects, bots, siteSettings, refreshData]
  );

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

export function useData() {
  const ctx = useContext(DataContext);
  if (!ctx) {
    throw new Error('useData must be used inside DataProvider');
  }
  return ctx;
}
