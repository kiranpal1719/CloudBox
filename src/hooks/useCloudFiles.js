import { useEffect, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from '../firebase';
import { subscribeToFiles, subscribeToFolders } from '../services/cloudFiles';

export default function useCloudFiles() {
  const [user, setUser] = useState(auth.currentUser);
  const [files, setFiles] = useState([]);
  const [folders, setFolders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => onAuthStateChanged(auth, setUser), []);
  useEffect(() => {
    if (!user) { setFiles([]); setFolders([]); setLoading(false); return undefined; }
    setLoading(true);
    const stopFiles = subscribeToFiles(user.uid, setFiles, (e) => setError(e.message));
    const stopFolders = subscribeToFolders(user.uid, setFolders, (e) => setError(e.message));
    setLoading(false);
    return () => { stopFiles(); stopFolders(); };
  }, [user]);
  return { user, files, folders, loading, error };
}
