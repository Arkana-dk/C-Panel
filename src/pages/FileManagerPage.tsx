import React, { useState, useMemo, useRef } from 'react';
import { useCloudPanel } from '../context/CloudPanelContext';
import { FileItem } from '../types';
import { Icon } from '../components/Icon';
import { Modal } from '../components/Modal';

export const FileManagerPage: React.FC = () => {
  const { state, setActivePage, addFileItem, updateFileItem, deleteFileItems, showToast, t } =
    useCloudPanel();

  const [currentPath, setCurrentPath] = useState('/home/raka/nusantaratech.id/public_html');
  const [uploadZoneOpen, setUploadZoneOpen] = useState(true);
  const [filterQuery, setFilterQuery] = useState('');
  const [selectedIds, setSelectedIds] = useState<string[]>(['f-4']);
  const [newItemModal, setNewItemModal] = useState<'file' | 'folder' | null>(null);
  const [newItemName, setNewItemName] = useState('');
  const [editingFile, setEditingFile] = useState<FileItem | null>(null);
  const [editContent, setEditContent] = useState('');
  const [chmodTarget, setChmodTarget] = useState<FileItem | null>(null);
  const [chmodValue, setChmodValue] = useState('0644');
  const [deleteTargetIds, setDeleteTargetIds] = useState<string[] | null>(null);
  const [moveModalOpen, setMoveModalOpen] = useState(false);
  const [moveDest, setMoveDest] = useState('/home/raka/backups');

  const fileInputRef = useRef<HTMLInputElement>(null);

  const directoryFiles = useMemo(() => {
    const q = filterQuery.trim().toLowerCase();
    return state.files.filter(
      (f) => f.path === currentPath && (!q || f.name.toLowerCase().includes(q))
    );
  }, [state.files, currentPath, filterQuery]);

  const allSelected =
    directoryFiles.length > 0 && directoryFiles.every((f) => selectedIds.includes(f.id));

  const toggleSelectAll = () => {
    if (allSelected) {
      setSelectedIds([]);
    } else {
      setSelectedIds(directoryFiles.map((f) => f.id));
    }
  };

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const getActiveSelectedItems = () => {
    const inDir = directoryFiles.filter((f) => selectedIds.includes(f.id));
    return inDir;
  };

  const handleCreateItem = (e: React.FormEvent) => {
    e.preventDefault();
    const name = newItemName.trim();
    if (!name || !newItemModal) return;
    const isFolder = newItemModal === 'folder';
    addFileItem({
      name,
      path: currentPath,
      isFolder,
      size: isFolder ? '—' : '0 B',
      type: isFolder ? 'Folder' : name.endsWith('.php') ? 'PHP Script' : 'Text File',
      permissions: isFolder ? '0755' : '0644',
      modified: 'Just now',
      content: isFolder ? undefined : '',
    });
    setNewItemName('');
    setNewItemModal(null);
    showToast(`${isFolder ? 'Folder' : 'File'} "${name}" created.`);
  };

  const handleUploadFiles = (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    Array.from(fileList).forEach((file) => {
      const kb = (file.size / 1024).toFixed(1);
      addFileItem({
        name: file.name,
        path: currentPath,
        isFolder: false,
        size: file.size > 1024 * 1024 ? `${(file.size / (1024 * 1024)).toFixed(1)} MB` : `${kb} KB`,
        type: file.type || 'Uploaded File',
        permissions: '0644',
        modified: 'Just now',
        content: `// Uploaded file: ${file.name}`,
      });
    });
    showToast(`Uploaded ${fileList.length} file(s) to ${currentPath}.`);
  };

  const handleDownload = () => {
    const items = getActiveSelectedItems();
    const target = items[0] || directoryFiles.find((f) => !f.isFolder);
    if (!target) {
      showToast('Select a file to download.');
      return;
    }
    const blob = new Blob([target.content || `CloudPanel export: ${target.name}`], {
      type: 'text/plain;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = target.name;
    a.click();
    URL.revokeObjectURL(url);
    showToast(`Downloading ${target.name}...`);
  };

  const handleCopy = () => {
    const items = getActiveSelectedItems();
    if (items.length === 0) {
      showToast('Select at least one file to copy.');
      return;
    }
    items.forEach((item) => {
      addFileItem({
        ...item,
        name: item.isFolder ? `${item.name}-copy` : `${item.name}.bak`,
        modified: 'Just now',
      });
    });
    showToast(`Duplicated ${items.length} item(s).`);
  };

  const handleMoveSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const items = getActiveSelectedItems();
    items.forEach((item) => {
      updateFileItem(item.id, { path: moveDest });
    });
    setMoveModalOpen(false);
    setSelectedIds([]);
    showToast(`Moved ${items.length} item(s) to ${moveDest}.`);
  };

  const handleCompress = () => {
    const items = getActiveSelectedItems();
    if (items.length === 0) {
      showToast('Select files to compress.');
      return;
    }
    const archiveName = items.length === 1 ? `${items[0].name}.zip` : 'archive-bundle.zip';
    addFileItem({
      name: archiveName,
      path: currentPath,
      isFolder: false,
      size: '24.8 MB',
      type: 'ZIP Archive',
      permissions: '0644',
      modified: 'Just now',
    });
    showToast(`Created archive ${archiveName}.`);
  };

  const handleExtract = (file?: FileItem) => {
    const items = file ? [file] : getActiveSelectedItems();
    const zip = items.find((i) => i.name.endsWith('.zip') || i.name.endsWith('.tar.gz'));
    if (!zip) {
      showToast('Select a .zip or .tar.gz archive to extract.');
      return;
    }
    const folderName = zip.name.replace(/\.(zip|tar\.gz)$/, '');
    addFileItem({
      name: folderName,
      path: currentPath,
      isFolder: true,
      size: '—',
      type: 'Folder',
      permissions: '0755',
      modified: 'Just now',
    });
    showToast(`Extracted ${zip.name} into /${folderName}.`);
  };

  const openChmod = () => {
    const items = getActiveSelectedItems();
    const target = items[0] || directoryFiles[0];
    if (!target) return;
    setChmodTarget(target);
    setChmodValue(target.permissions);
  };

  const handleSaveChmod = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chmodTarget) return;
    updateFileItem(chmodTarget.id, { permissions: chmodValue });
    setChmodTarget(null);
    showToast(`Permissions for ${chmodTarget.name} set to ${chmodValue}.`);
  };

  const handleSaveFileEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingFile) return;
    updateFileItem(editingFile.id, { content: editContent, modified: 'Just now' });
    setEditingFile(null);
    showToast(`${editingFile.name} saved.`);
  };

  const handleConfirmDelete = () => {
    if (!deleteTargetIds) return;
    deleteFileItems(deleteTargetIds);
    setSelectedIds((prev) => prev.filter((id) => !deleteTargetIds.includes(id)));
    showToast(`Deleted ${deleteTargetIds.length} item(s).`);
    setDeleteTargetIds(null);
  };

  const pathSegments = currentPath.split('/').filter(Boolean);

  const treeNodes = [
    { label: 'nusantaratech.id', path: '/home/raka/nusantaratech.id/public_html', indent: 0, icon: 'folder_open' },
    { label: 'public_html', path: '/home/raka/nusantaratech.id/public_html', indent: 1, icon: 'folder' },
    { label: 'wp-content', path: '/home/raka/nusantaratech.id/public_html/wp-content', indent: 1, icon: 'folder' },
    { label: 'logs', path: '/home/raka/nusantaratech.id/logs', indent: 1, icon: 'folder' },
    { label: 'kopinusantara.id', path: '/home/raka/kopinusantara.id/public_html', indent: 0, icon: 'folder' },
    { label: 'backups', path: '/home/raka/backups', indent: 0, icon: 'folder' },
  ];

  const fileIcon = (item: FileItem) => {
    if (item.isFolder) return { name: 'folder', cls: 'text-light-primary dark:text-dark-primary' };
    if (item.name.endsWith('.zip') || item.name.endsWith('.tar.gz'))
      return { name: 'folder_zip', cls: 'text-warning' };
    if (item.name === 'wp-config.php')
      return { name: 'settings_applications', cls: 'text-light-on-surface-variant dark:text-dark-on-surface-variant' };
    if (item.name.endsWith('.php') || item.name.endsWith('.json'))
      return { name: 'code', cls: 'text-light-on-surface-variant dark:text-dark-on-surface-variant' };
    return { name: 'description', cls: 'text-light-on-surface-variant dark:text-dark-on-surface-variant' };
  };

  return (
    <div className="flex flex-col gap-4">
      {/* Page Breadcrumb & Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-1.5 text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mb-1"
          >
            <button
              type="button"
              onClick={() => setActivePage('dashboard')}
              className="hover:text-light-primary dark:hover:text-dark-primary"
            >
              Hosting Management
            </button>
            <Icon name="chevron_right" className="text-[16px]" />
            <span className="text-light-on-surface dark:text-dark-on-surface font-medium">
              File Manager
            </span>
          </nav>
          <h1 className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface">
            {t('files.title')}
          </h1>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setNewItemModal('folder')}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container text-label-lg text-light-on-surface dark:text-dark-on-surface transition-colors whitespace-nowrap"
          >
            <Icon name="create_new_folder" className="text-[18px]" />
            <span>New Folder</span>
          </button>
          <button
            type="button"
            onClick={() => setUploadZoneOpen((v) => !v)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-light-primary-container hover:bg-light-primary text-light-on-primary text-label-lg transition-colors whitespace-nowrap"
          >
            <Icon name="upload" className="text-[18px]" />
            <span>Upload Files</span>
          </button>
        </div>
      </div>

      {/* Drag-and-Drop Upload Zone */}
      {uploadZoneOpen && (
        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            handleUploadFiles(e.dataTransfer.files);
          }}
          className="rounded border-2 border-dashed border-accent/50 bg-light-primary-container/5 dark:bg-dark-primary-container/10 p-4 flex flex-col sm:flex-row items-center justify-between gap-3"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-light-primary-container/15 text-light-primary dark:text-dark-primary flex items-center justify-center shrink-0">
              <Icon name="cloud_upload" className="text-[20px]" />
            </div>
            <div>
              <p className="text-title-md text-light-on-surface dark:text-dark-on-surface">
                Drag and drop files here to upload
              </p>
              <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Uploading to <span className="font-mono">{currentPath}</span> (Max 512 MB)
              </p>
            </div>
          </div>
          <input
            ref={fileInputRef}
            type="file"
            multiple
            className="hidden"
            onChange={(e) => handleUploadFiles(e.target.files)}
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="px-3 py-1.5 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-label-md hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container whitespace-nowrap"
          >
            Browse Computer
          </button>
        </div>
      )}

      {/* File Explorer Split Container */}
      <div className="bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded overflow-hidden grid grid-cols-1 md:grid-cols-12">
        {/* Folder Tree Sidebar */}
        <aside className="md:col-span-3 border-b md:border-b-0 md:border-r border-light-outline-variant dark:border-dark-outline-variant p-3 flex flex-col gap-1 bg-light-surface-container-low/40 dark:bg-dark-surface-container/30">
          <p className="px-2 py-1 text-label-sm uppercase text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Directory Tree
          </p>
          <button
            type="button"
            onClick={() => setCurrentPath('/home/raka/nusantaratech.id/public_html')}
            className="flex items-center gap-2 px-2 py-1.5 rounded-sm text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container text-left"
          >
            <Icon name="home" className="text-[18px]" />
            <span className="font-mono text-mono-sm">/home/raka</span>
          </button>
          <div className="pl-3 flex flex-col gap-1">
            {treeNodes.map((node) => {
              const active = currentPath === node.path && node.label !== 'nusantaratech.id';
              return (
                <button
                  key={`${node.label}-${node.path}`}
                  type="button"
                  onClick={() => {
                    setCurrentPath(node.path);
                    setSelectedIds([]);
                  }}
                  style={{ marginLeft: node.indent ? `${node.indent * 16}px` : undefined }}
                  className={`flex items-center gap-2 px-2 py-1.5 rounded-sm text-left transition-colors ${
                    active
                      ? 'bg-light-primary-container/10 dark:bg-dark-primary-container/20 text-light-primary dark:text-dark-primary font-medium'
                      : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container'
                  }`}
                >
                  <Icon
                    name={node.icon}
                    className={`text-[18px] ${
                      node.label === 'nusantaratech.id' ? 'text-light-primary dark:text-dark-primary' : ''
                    }`}
                  />
                  <span className="font-mono text-mono-sm truncate">{node.label}</span>
                </button>
              );
            })}
          </div>
        </aside>

        {/* Explorer Main Pane */}
        <div className="md:col-span-9 flex flex-col min-w-0">
          {/* Path Breadcrumb + Explorer Action Toolbar */}
          <div className="px-4 py-3 border-b border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1 font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant flex-wrap">
                <Icon name="folder_open" className="text-[16px]" />
                {pathSegments.map((seg, idx) => (
                  <React.Fragment key={`${seg}-${idx}`}>
                    {idx > 0 && <span>/</span>}
                    <button
                      type="button"
                      onClick={() => {
                        if (seg === 'nusantaratech.id' || seg === 'public_html') {
                          setCurrentPath('/home/raka/nusantaratech.id/public_html');
                        }
                      }}
                      className={
                        idx === pathSegments.length - 1
                          ? 'text-light-on-surface dark:text-dark-on-surface font-medium'
                          : 'hover:text-light-primary dark:hover:text-dark-primary'
                      }
                    >
                      {seg}
                    </button>
                  </React.Fragment>
                ))}
              </div>
              <div className="relative w-full sm:w-56">
                <Icon
                  name="search"
                  className="text-[16px] text-light-outline absolute left-2.5 top-1/2 -translate-y-1/2"
                />
                <input
                  type="search"
                  value={filterQuery}
                  onChange={(e) => setFilterQuery(e.target.value)}
                  placeholder="Filter current folder..."
                  className="w-full pl-8 pr-3 py-1 rounded bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-body-sm focus:outline-none focus:ring-2 focus:ring-accent"
                />
              </div>
            </div>

            {/* Action Toolbar */}
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setNewItemModal('file')}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-sm text-label-md text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container"
              >
                <Icon name="note_add" className="text-[16px]" />
                <span>New File</span>
              </button>
              <button
                type="button"
                onClick={handleDownload}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-sm text-label-md text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container"
              >
                <Icon name="download" className="text-[16px]" />
                <span>Download</span>
              </button>
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-sm text-label-md text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container"
              >
                <Icon name="content_copy" className="text-[16px]" />
                <span>Copy</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  if (getActiveSelectedItems().length === 0) {
                    showToast('Select items to move.');
                    return;
                  }
                  setMoveModalOpen(true);
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-sm text-label-md text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container"
              >
                <Icon name="drive_file_move" className="text-[16px]" />
                <span>Move</span>
              </button>
              <button
                type="button"
                onClick={handleCompress}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-sm text-label-md text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container"
              >
                <Icon name="archive" className="text-[16px]" />
                <span>Compress</span>
              </button>
              <button
                type="button"
                onClick={() => handleExtract()}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-sm text-label-md text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container"
              >
                <Icon name="unarchive" className="text-[16px]" />
                <span>Extract</span>
              </button>
              <button
                type="button"
                onClick={openChmod}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-sm text-label-md text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container"
              >
                <Icon name="key" className="text-[16px]" />
                <span>Permissions</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  const items = getActiveSelectedItems();
                  if (items.length === 0) {
                    showToast('Select at least one item to delete.');
                    return;
                  }
                  setDeleteTargetIds(items.map((i) => i.id));
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-sm text-label-md text-light-error dark:text-dark-error hover:bg-light-error-container/40"
              >
                <Icon name="delete" className="text-[16px]" />
                <span>Delete</span>
              </button>
            </div>
          </div>

          {/* File & Folder List Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-light-surface-container-low dark:bg-dark-surface-container border-b border-light-outline-variant dark:border-dark-outline-variant">
                <tr>
                  <th scope="col" className="w-10 px-4 py-2.5">
                    <input
                      type="checkbox"
                      checked={allSelected}
                      onChange={toggleSelectAll}
                      aria-label="Select all files"
                      className="rounded border-light-outline-variant text-light-primary-container focus:ring-accent"
                    />
                  </th>
                  <th scope="col" className="px-3 py-2.5 text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant font-medium">
                    Name
                  </th>
                  <th scope="col" className="px-3 py-2.5 text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant font-medium">
                    Size
                  </th>
                  <th scope="col" className="px-3 py-2.5 text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant font-medium">
                    Type
                  </th>
                  <th scope="col" className="px-3 py-2.5 text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant font-medium">
                    Permissions
                  </th>
                  <th scope="col" className="px-3 py-2.5 text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant font-medium">
                    Last Modified
                  </th>
                  <th scope="col" className="px-4 py-2.5 text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant font-medium text-right">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant text-body-md">
                {directoryFiles.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-8 text-center text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      This folder is empty or no files match your filter.
                    </td>
                  </tr>
                ) : (
                  directoryFiles.map((item) => {
                    const ic = fileIcon(item);
                    const isChecked = selectedIds.includes(item.id);
                    return (
                      <tr
                        key={item.id}
                        className="hover:bg-light-surface-container-low/60 dark:hover:bg-dark-surface-container/60"
                      >
                        <td className="px-4 py-2.5">
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => toggleSelect(item.id)}
                            aria-label={`Select ${item.name}`}
                            className="rounded border-light-outline-variant text-light-primary-container focus:ring-accent"
                          />
                        </td>
                        <td className="px-3 py-2.5 font-medium">
                          <button
                            type="button"
                            onClick={() => {
                              if (item.isFolder) {
                                const next = `${currentPath}/${item.name}`;
                                if (state.files.some((f) => f.path === next)) {
                                  setCurrentPath(next);
                                  setSelectedIds([]);
                                } else {
                                  showToast(`Opened ${item.name}/`);
                                }
                              } else if (!item.name.endsWith('.zip') && !item.name.endsWith('.tar.gz')) {
                                setEditingFile(item);
                                setEditContent(item.content || '');
                              }
                            }}
                            className="flex items-center gap-2.5 text-left hover:text-light-primary dark:hover:text-dark-primary"
                          >
                            <Icon name={ic.name} className={`text-[18px] ${ic.cls}`} />
                            <span className={!item.isFolder ? 'font-mono text-mono-md' : ''}>
                              {item.name}
                            </span>
                          </button>
                        </td>
                        <td className="px-3 py-2.5 text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                          {item.size}
                        </td>
                        <td className="px-3 py-2.5 text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                          {item.type}
                        </td>
                        <td className="px-3 py-2.5 font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                          {item.permissions}
                        </td>
                        <td className="px-3 py-2.5 text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums whitespace-nowrap">
                          {item.modified}
                        </td>
                        <td className="px-4 py-2.5 text-right">
                          <div className="inline-flex items-center gap-1">
                            {item.isFolder ? (
                              <button
                                type="button"
                                onClick={() => {
                                  setChmodTarget(item);
                                  setChmodValue(item.permissions);
                                }}
                                aria-label={`Permissions for ${item.name}`}
                                className="w-8 h-8 rounded inline-flex items-center justify-center text-light-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container"
                              >
                                <Icon name="more_vert" className="text-[18px]" />
                              </button>
                            ) : (
                              <>
                                {item.name.endsWith('.zip') || item.name.endsWith('.tar.gz') ? (
                                  <button
                                    type="button"
                                    onClick={() => handleExtract(item)}
                                    aria-label={`Extract ${item.name}`}
                                    className="w-8 h-8 rounded inline-flex items-center justify-center text-light-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container"
                                  >
                                    <Icon name="unarchive" className="text-[18px]" />
                                  </button>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setEditingFile(item);
                                      setEditContent(item.content || '');
                                    }}
                                    aria-label={`Edit ${item.name}`}
                                    className="w-8 h-8 rounded inline-flex items-center justify-center text-light-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container"
                                  >
                                    <Icon name="edit" className="text-[18px]" />
                                  </button>
                                )}
                                <button
                                  type="button"
                                  onClick={() => setDeleteTargetIds([item.id])}
                                  aria-label={`Delete ${item.name}`}
                                  className="w-8 h-8 rounded inline-flex items-center justify-center text-light-on-surface-variant hover:text-light-error hover:bg-light-error-container/40"
                                >
                                  <Icon name="delete" className="text-[18px]" />
                                </button>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Create File/Folder Modal */}
      <Modal
        open={Boolean(newItemModal)}
        onClose={() => setNewItemModal(null)}
        title={newItemModal === 'folder' ? 'Create New Folder' : 'Create New File'}
        subtitle={`Inside ${currentPath}`}
      >
        <form className="p-6 flex flex-col gap-4" onSubmit={handleCreateItem}>
          <div className="flex flex-col gap-1.5">
            <label className="text-label-md text-light-on-surface dark:text-dark-on-surface">
              Item Name
            </label>
            <input
              type="text"
              value={newItemName}
              onChange={(e) => setNewItemName(e.target.value)}
              placeholder={newItemModal === 'folder' ? 'e.g. uploads' : 'e.g. robots.txt'}
              required
              className="w-full px-3 py-2 rounded bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-mono text-mono-md"
            />
          </div>
          <footer className="pt-4 border-t border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setNewItemModal(null)}
              className="px-4 py-2 rounded border border-light-outline-variant dark:border-dark-outline-variant text-label-lg"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded bg-light-primary-container text-light-on-primary text-label-lg"
            >
              Create
            </button>
          </footer>
        </form>
      </Modal>

      {/* Edit File Content Modal */}
      <Modal
        open={Boolean(editingFile)}
        onClose={() => setEditingFile(null)}
        title="Edit File"
        subtitle={editingFile?.name}
        maxWidth="max-w-2xl"
      >
        <form className="p-6 flex flex-col gap-4" onSubmit={handleSaveFileEdit}>
          <textarea
            rows={10}
            value={editContent}
            onChange={(e) => setEditContent(e.target.value)}
            className="w-full p-3 rounded bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-mono text-mono-sm focus:outline-none focus:ring-2 focus:ring-accent"
          />
          <footer className="pt-4 border-t border-light-outline-variant dark:border-dark-outline-variant flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setEditingFile(null)}
              className="px-4 py-2 rounded border border-light-outline-variant dark:border-dark-outline-variant text-label-lg"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded bg-light-primary-container text-light-on-primary text-label-lg"
            >
              Save File
            </button>
          </footer>
        </form>
      </Modal>

      {/* Change Permissions (CHMOD) Modal */}
      <Modal
        open={Boolean(chmodTarget)}
        onClose={() => setChmodTarget(null)}
        title="Change Permissions"
        subtitle={chmodTarget?.name}
        maxWidth="max-w-sm"
      >
        <form className="p-6 flex flex-col gap-4" onSubmit={handleSaveChmod}>
          <div className="flex flex-col gap-1.5">
            <label className="text-label-md">Numeric Mode (CHMOD)</label>
            <input
              type="text"
              value={chmodValue}
              onChange={(e) => setChmodValue(e.target.value)}
              className="px-3 py-2 rounded bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-mono text-mono-md"
            />
          </div>
          <footer className="pt-4 border-t border-light-outline-variant dark:border-dark-outline-variant flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setChmodTarget(null)}
              className="px-4 py-2 rounded border border-light-outline-variant dark:border-dark-outline-variant text-label-lg"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded bg-light-primary-container text-light-on-primary text-label-lg"
            >
              Apply
            </button>
          </footer>
        </form>
      </Modal>

      {/* Move Items Modal */}
      <Modal
        open={moveModalOpen}
        onClose={() => setMoveModalOpen(false)}
        title="Move Selected Items"
        maxWidth="max-w-sm"
      >
        <form className="p-6 flex flex-col gap-4" onSubmit={handleMoveSubmit}>
          <div className="flex flex-col gap-1.5">
            <label className="text-label-md">Destination Path</label>
            <select
              value={moveDest}
              onChange={(e) => setMoveDest(e.target.value)}
              className="px-3 py-2 rounded bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-mono text-mono-sm"
            >
              <option value="/home/raka/nusantaratech.id/public_html">/home/raka/nusantaratech.id/public_html</option>
              <option value="/home/raka/nusantaratech.id/logs">/home/raka/nusantaratech.id/logs</option>
              <option value="/home/raka/kopinusantara.id/public_html">/home/raka/kopinusantara.id/public_html</option>
              <option value="/home/raka/backups">/home/raka/backups</option>
            </select>
          </div>
          <footer className="pt-4 border-t border-light-outline-variant dark:border-dark-outline-variant flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setMoveModalOpen(false)}
              className="px-4 py-2 rounded border border-light-outline-variant dark:border-dark-outline-variant text-label-lg"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded bg-light-primary-container text-light-on-primary text-label-lg"
            >
              Move Here
            </button>
          </footer>
        </form>
      </Modal>

      {/* Delete File Confirmation Modal */}
      <Modal
        open={Boolean(deleteTargetIds)}
        onClose={() => setDeleteTargetIds(null)}
        title="Delete File?"
        titleClassName="text-light-error dark:text-dark-error"
        isAlert
      >
        <div className="p-6">
          <p className="text-body-md text-light-on-surface dark:text-dark-on-surface">
            Are you sure you want to permanently delete{' '}
            <strong className="font-mono">
              {deleteTargetIds?.length === 1
                ? state.files.find((f) => f.id === deleteTargetIds[0])?.name
                : `${deleteTargetIds?.length} selected items`}
            </strong>
            ? This action cannot be undone.
          </p>
        </div>
        <footer className="px-6 py-4 border-t border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={() => setDeleteTargetIds(null)}
            className="px-4 py-2 rounded border border-light-outline-variant dark:border-dark-outline-variant text-label-lg"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleConfirmDelete}
            className="px-4 py-2 rounded bg-light-error text-light-on-error text-label-lg"
          >
            Delete File
          </button>
        </footer>
      </Modal>
    </div>
  );
};
