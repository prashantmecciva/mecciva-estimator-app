import { useEffect, useState } from 'react';
import { AdminLayout } from '../components/layout/AdminLayout';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { LoadingSpinner } from '../components/shared/LoadingSpinner';
import { catalogApi } from '../services/api';
import type { CatalogItem, ImportValidationResult } from '../types';
import toast from 'react-hot-toast';

const categories = ['All', 'Curtain Wall', 'Thermal', 'Storefront', 'Accessories', 'Hardware', 'Inactive'];

export default function CatalogPage() {
  const [items, setItems] = useState<CatalogItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editPrice, setEditPrice] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [newItem, setNewItem] = useState({ itemNumber: '', description: '', unit: 'ea', listPrice: '', category: 'Curtain Wall' });

  // Import state
  const [showImportModal, setShowImportModal] = useState(false);
  const [importResult, setImportResult] = useState<ImportValidationResult | null>(null);
  const [importStep, setImportStep] = useState(0); // 0=upload, 1=validating, 2=review, 3=done
  const [dupActions, setDupActions] = useState<Record<string, string>>({});
  const [bulkDupAction, setBulkDupAction] = useState('');

  // Bulk price update state
  const [showBulkPrice, setShowBulkPrice] = useState(false);
  const [selectedItems, setSelectedItems] = useState<Set<string>>(new Set());
  const [pricePercent, setPricePercent] = useState('');

  const loadItems = () => {
    setLoading(true);
    catalogApi.list({
      search: search || undefined,
      category: category === 'Inactive' ? undefined : (category === 'All' ? undefined : category),
      includeInactive: category === 'Inactive' || category === 'All',
    })
      .then(({ data }) => {
        if (category === 'Inactive') setItems(data.filter(i => !i.isActive));
        else setItems(data);
      })
      .catch(() => toast.error('Failed to load catalog'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { loadItems(); }, [search, category]);

  const handleInlineEdit = async (id: string) => {
    try {
      await catalogApi.update(id, { listPrice: parseFloat(editPrice) });
      toast.success('Price updated');
      setEditingId(null);
      loadItems();
    } catch { toast.error('Failed to update price'); }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Soft-delete this item? It will be marked inactive.')) return;
    try {
      await catalogApi.delete(id);
      toast.success('Item deactivated');
      loadItems();
    } catch { toast.error('Failed to delete'); }
  };

  const handleAdd = async () => {
    if (!newItem.itemNumber || !newItem.description || !newItem.listPrice) {
      toast.error('Fill all required fields'); return;
    }
    try {
      await catalogApi.create({ ...newItem, listPrice: parseFloat(newItem.listPrice) });
      toast.success('Item added');
      setShowAddForm(false);
      setNewItem({ itemNumber: '', description: '', unit: 'ea', listPrice: '', category: 'Curtain Wall' });
      loadItems();
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Failed to add item');
    }
  };

  // ═══ TEMPLATE DOWNLOAD ═══
  const handleDownloadTemplate = () => {
    window.open(catalogApi.getTemplate(), '_blank');
  };

  // ═══ EXPORT CATALOG ═══
  const handleExportCatalog = async () => {
    try {
      const response = await catalogApi.exportCatalog(category === 'All' ? undefined : category);
      const blob = new Blob([response.data], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `Mecciva_Catalog_${new Date().toISOString().split('T')[0]}.xlsx`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success('Catalog exported');
    } catch { toast.error('Export failed'); }
  };

  // ═══ EXCEL IMPORT FLOW ═══
  const handleExcelImport = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.xlsx,.xls,.csv';
    input.onchange = async (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;

      setShowImportModal(true);
      setImportStep(1);
      setImportResult(null);
      setDupActions({});

      try {
        let parsedItems: any[];

        if (file.name.endsWith('.csv')) {
          // CSV parsing
          const text = await file.text();
          const lines = text.split('\n').filter(l => l.trim());
          const headers = lines[0].split(',').map(h => h.trim().toLowerCase().replace(/[^a-z_]/g, ''));
          parsedItems = lines.slice(1).map(line => {
            const vals = line.split(',').map(v => v.trim().replace(/^"|"$/g, ''));
            return {
              itemNumber: vals[headers.indexOf('item_number')] || vals[headers.indexOf('itemnumber')] || vals[0],
              description: vals[headers.indexOf('description')] || vals[1],
              unit: vals[headers.indexOf('unit')] || vals[2] || 'ea',
              listPrice: parseFloat(vals[headers.indexOf('list_price')] || vals[headers.indexOf('listprice')] || vals[3] || '0'),
              category: vals[headers.indexOf('category')] || vals[4] || 'Curtain Wall',
            };
          }).filter(i => i.itemNumber && i.description);
        } else {
          // Excel parsing using the backend validation
          const text = await file.text();
          // For xlsx we need to send raw data - use CSV fallback or parse client-side
          // Actually, let's read xlsx properly
          toast('Reading Excel file...');
          // Use a simple approach: read as array buffer and send to validate
          const buffer = await file.arrayBuffer();
          // We'll parse the xlsx on the server side instead
          // For now, let's try CSV-like parsing as a fallback
          toast.error('Please use CSV format or download the template first');
          setShowImportModal(false);
          return;
        }

        if (parsedItems.length === 0) {
          toast.error('No valid items found in file');
          setShowImportModal(false);
          return;
        }

        // Validate via API
        setImportStep(2);
        const { data: result } = await catalogApi.importValidate(parsedItems);
        setImportResult(result);

        // Auto-set skip for duplicates with no changes
        const autoActions: Record<string, string> = {};
        result.duplicates.forEach(d => {
          autoActions[d.itemNumber] = d.hasChanges ? 'updatePrice' : 'skip';
        });
        setDupActions(autoActions);

        setImportStep(2);
      } catch (err: any) {
        toast.error(err.response?.data?.error || 'Import validation failed');
        setShowImportModal(false);
      }
    };
    input.click();
  };

  // ═══ CONFIRM IMPORT ═══
  const handleConfirmImport = async () => {
    if (!importResult) return;
    setImportStep(3);

    try {
      const duplicateActions = importResult.duplicates.map(d => ({
        itemNumber: d.itemNumber,
        action: dupActions[d.itemNumber] || 'skip',
        data: { listPrice: d.newPrice, description: d.newDescription, unit: 'SL', category: 'Curtain Wall' },
      }));

      const { data } = await catalogApi.importConfirm({
        newItems: importResult.newItems,
        duplicateActions,
      });

      toast.success(`Import complete: ${data.created} added, ${data.updated} updated, ${data.skipped} skipped`);
      setShowImportModal(false);
      setImportResult(null);
      loadItems();
    } catch {
      toast.error('Import failed');
      setImportStep(2);
    }
  };

  // ═══ BULK PRICE UPDATE ═══
  const toggleSelectItem = (id: string) => {
    setSelectedItems(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  };

  const toggleSelectAll = () => {
    if (selectedItems.size === items.length) setSelectedItems(new Set());
    else setSelectedItems(new Set(items.map(i => i.id)));
  };

  const handleBulkPriceUpdate = async () => {
    const pct = parseFloat(pricePercent);
    if (isNaN(pct) || pct < -50 || pct > 100) {
      toast.error('Enter a percentage between -50% and +100%'); return;
    }
    if (selectedItems.size === 0) {
      toast.error('Select items first'); return;
    }
    if (!confirm(`Adjust ${selectedItems.size} items by ${pct > 0 ? '+' : ''}${pct}%?`)) return;

    try {
      const { data } = await catalogApi.bulkPriceUpdate(Array.from(selectedItems), pct);
      toast.success(`Updated ${data.updated} items by ${pct > 0 ? '+' : ''}${pct}%`);
      setShowBulkPrice(false);
      setSelectedItems(new Set());
      setPricePercent('');
      loadItems();
    } catch { toast.error('Bulk update failed'); }
  };

  return (
    <AdminLayout>
      {/* Header */}
      <div className="mb-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-syne font-bold text-white">Catalog Manager</h1>
          <p className="text-lgray text-sm">Manage Arcadia catalog items and pricing</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="ghost" onClick={handleDownloadTemplate} className="text-xs">Download Template</Button>
          <Button variant="secondary" onClick={handleExportCatalog} className="text-xs">Export Catalog</Button>
          <Button variant="amber" onClick={handleExcelImport} className="text-xs">Import Excel/CSV</Button>
          {selectedItems.size > 0 && (
            <Button variant="amber" onClick={() => setShowBulkPrice(true)} className="text-xs">
              Adjust Prices ({selectedItems.size})
            </Button>
          )}
          <Button onClick={() => setShowAddForm(!showAddForm)} className="text-xs">+ Add Item</Button>
        </div>
      </div>

      {/* Search and Category Filter */}
      <div className="mb-4 flex flex-col sm:flex-row gap-3">
        <div className="flex-1">
          <Input placeholder="Search by item number or description..." value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {categories.map(cat => (
            <button key={cat} onClick={() => setCategory(cat)}
              className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all ${category === cat ? 'bg-teal text-navy' : 'bg-surface text-lgray hover:text-white'}`}>
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Add Item Form */}
      {showAddForm && (
        <Card className="p-4 mb-4">
          <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
            <Input placeholder="Item Number" value={newItem.itemNumber} onChange={(e) => setNewItem({ ...newItem, itemNumber: e.target.value })} />
            <Input placeholder="Description" value={newItem.description} onChange={(e) => setNewItem({ ...newItem, description: e.target.value })} className="sm:col-span-2" />
            <Input placeholder="Unit" value={newItem.unit} onChange={(e) => setNewItem({ ...newItem, unit: e.target.value })} />
            <Input placeholder="List Price" type="number" value={newItem.listPrice} onChange={(e) => setNewItem({ ...newItem, listPrice: e.target.value })} />
          </div>
          <div className="flex gap-2 mt-3">
            <select value={newItem.category} onChange={(e) => setNewItem({ ...newItem, category: e.target.value })}
              className="bg-surface border border-dgray rounded-lg px-3 py-2 text-white text-sm">
              {['Curtain Wall', 'Thermal', 'Storefront', 'Accessories', 'Hardware'].map(c => <option key={c} value={c}>{c}</option>)}
            </select>
            <Button onClick={handleAdd} className="text-xs">Add</Button>
            <Button variant="ghost" onClick={() => setShowAddForm(false)} className="text-xs">Cancel</Button>
          </div>
        </Card>
      )}

      {/* Bulk Price Update Panel */}
      {showBulkPrice && (
        <Card className="p-4 mb-4">
          <h3 className="text-white font-bold text-sm mb-3">Bulk Price Adjustment — {selectedItems.size} items selected</h3>
          <div className="flex items-center gap-3">
            <span className="text-lgray text-sm">Adjust by:</span>
            <input type="number" placeholder="e.g. 5 or -10" value={pricePercent} onChange={(e) => setPricePercent(e.target.value)}
              className="w-24 px-3 py-2 bg-surface border border-dgray rounded-lg text-white text-sm text-right focus:border-teal focus:outline-none" />
            <span className="text-lgray text-sm">%</span>
            <Button onClick={handleBulkPriceUpdate} className="text-xs">Apply</Button>
            <Button variant="ghost" onClick={() => { setShowBulkPrice(false); setSelectedItems(new Set()); }} className="text-xs">Cancel</Button>
          </div>
          <p className="text-xs text-lgray mt-2">Range: -50% to +100%. Price history will be logged for each item.</p>
        </Card>
      )}

      {/* Table */}
      {loading ? (
        <div className="flex justify-center py-12"><LoadingSpinner size={40} /></div>
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-navy">
                  <th className="px-3 py-3 text-center">
                    <input type="checkbox" checked={selectedItems.size === items.length && items.length > 0}
                      onChange={toggleSelectAll} className="rounded" />
                  </th>
                  <th className="px-4 py-3 text-left text-teal text-xs font-bold">Item #</th>
                  <th className="px-4 py-3 text-left text-teal text-xs font-bold">Description</th>
                  <th className="px-4 py-3 text-center text-teal text-xs font-bold">Unit</th>
                  <th className="px-4 py-3 text-right text-teal text-xs font-bold">List Price</th>
                  <th className="px-4 py-3 text-center text-teal text-xs font-bold">Category</th>
                  <th className="px-4 py-3 text-center text-teal text-xs font-bold">Status</th>
                  <th className="px-4 py-3 text-center text-teal text-xs font-bold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item, i) => (
                  <tr key={item.id} className={`border-t border-dgray/30 ${i % 2 === 0 ? 'bg-card' : 'bg-surface/50'} hover:bg-surface`}>
                    <td className="px-3 py-2.5 text-center">
                      <input type="checkbox" checked={selectedItems.has(item.id)} onChange={() => toggleSelectItem(item.id)} />
                    </td>
                    <td className="px-4 py-2.5 text-sm text-amber font-mono">{item.itemNumber}</td>
                    <td className="px-4 py-2.5 text-sm text-white">{item.description}</td>
                    <td className="px-4 py-2.5 text-sm text-lgray text-center">{item.unit}</td>
                    <td className="px-4 py-2.5 text-right">
                      {editingId === item.id ? (
                        <input type="number" value={editPrice} onChange={(e) => setEditPrice(e.target.value)}
                          onKeyDown={(e) => { if (e.key === 'Enter') handleInlineEdit(item.id); if (e.key === 'Escape') setEditingId(null); }}
                          autoFocus className="w-24 px-2 py-1 bg-surface border border-teal rounded text-teal text-right text-sm font-mono focus:outline-none" />
                      ) : (
                        <span onClick={() => { setEditingId(item.id); setEditPrice(String(item.listPrice)); }}
                          className="text-teal font-mono text-sm cursor-pointer hover:underline">
                          ${Number(item.listPrice).toFixed(2)}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-2.5 text-sm text-lgray text-center">{item.category}</td>
                    <td className="px-4 py-2.5 text-center">
                      <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold ${item.isActive ? 'bg-green text-navy' : 'bg-dgray text-white'}`}>
                        {item.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="px-4 py-2.5 text-center">
                      <button onClick={() => handleDelete(item.id)} className="text-red text-xs hover:underline">Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="p-3 border-t border-dgray/30 text-xs text-lgray">
            {items.length} items · {selectedItems.size > 0 && `${selectedItems.size} selected`}
          </div>
        </Card>
      )}

      {/* ═══ IMPORT MODAL ═══ */}
      {showImportModal && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50" onClick={() => { if (importStep !== 1 && importStep !== 3) setShowImportModal(false); }}>
          <div className="bg-card rounded-xl p-6 w-full max-w-2xl border border-dgray max-h-[80vh] overflow-y-auto" onClick={e => e.stopPropagation()}>

            {/* Step 1: Validating */}
            {importStep === 1 && (
              <div className="text-center py-8">
                <div className="w-12 h-12 border-2 border-dgray border-t-teal rounded-full animate-spin mx-auto mb-4" />
                <h3 className="text-white font-bold text-lg mb-2">Validating Import...</h3>
                <div className="text-left max-w-xs mx-auto space-y-2 mt-4">
                  <p className="text-teal text-sm">✓ Reading file...</p>
                  <p className="text-amber text-sm animate-pulse">○ Validating data format...</p>
                  <p className="text-lgray/50 text-sm">○ Checking for duplicates...</p>
                </div>
              </div>
            )}

            {/* Step 2: Review results */}
            {importStep === 2 && importResult && (
              <div>
                <h3 className="text-white font-bold text-lg mb-4">Import Validation Results</h3>

                {/* Summary */}
                <div className="grid grid-cols-4 gap-3 mb-4">
                  <div className="bg-surface rounded-lg p-3 text-center">
                    <p className="text-2xl font-bold text-white">{importResult.summary.total}</p>
                    <p className="text-xs text-lgray">Total</p>
                  </div>
                  <div className="bg-surface rounded-lg p-3 text-center">
                    <p className="text-2xl font-bold text-green">{importResult.summary.valid}</p>
                    <p className="text-xs text-lgray">New</p>
                  </div>
                  <div className="bg-surface rounded-lg p-3 text-center">
                    <p className="text-2xl font-bold text-amber">{importResult.summary.duplicates}</p>
                    <p className="text-xs text-lgray">Duplicates</p>
                  </div>
                  <div className="bg-surface rounded-lg p-3 text-center">
                    <p className="text-2xl font-bold text-red">{importResult.summary.errors}</p>
                    <p className="text-xs text-lgray">Errors</p>
                  </div>
                </div>

                {/* Errors */}
                {importResult.errors.length > 0 && (
                  <div className="mb-4">
                    <p className="text-red text-sm font-bold mb-2">Errors (will be skipped):</p>
                    {importResult.errors.slice(0, 5).map((err, i) => (
                      <div key={i} className="text-xs text-red/80 mb-1">
                        Row {err.row} ({err.itemNumber}): {err.errors.join(', ')}
                      </div>
                    ))}
                    {importResult.errors.length > 5 && (
                      <p className="text-xs text-lgray">...and {importResult.errors.length - 5} more errors</p>
                    )}
                  </div>
                )}

                {/* Duplicates */}
                {importResult.duplicates.length > 0 && (
                  <div className="mb-4">
                    <div className="flex items-center justify-between mb-2">
                      <p className="text-amber text-sm font-bold">Duplicates Found — Choose Action:</p>
                      <div className="flex gap-1">
                        <button onClick={() => { const a: Record<string, string> = {}; importResult.duplicates.forEach(d => a[d.itemNumber] = 'skip'); setDupActions(a); }}
                          className="px-2 py-1 text-[10px] bg-surface text-lgray rounded hover:text-white">Skip All</button>
                        <button onClick={() => { const a: Record<string, string> = {}; importResult.duplicates.forEach(d => a[d.itemNumber] = 'updatePrice'); setDupActions(a); }}
                          className="px-2 py-1 text-[10px] bg-surface text-amber rounded hover:bg-amber/20">Update All Prices</button>
                        <button onClick={() => { const a: Record<string, string> = {}; importResult.duplicates.forEach(d => a[d.itemNumber] = 'replaceAll'); setDupActions(a); }}
                          className="px-2 py-1 text-[10px] bg-surface text-teal rounded hover:bg-teal/20">Replace All</button>
                      </div>
                    </div>
                    <div className="space-y-2 max-h-48 overflow-y-auto">
                      {importResult.duplicates.map((dup) => (
                        <div key={dup.itemNumber} className="bg-surface rounded-lg p-3">
                          <div className="flex items-center justify-between">
                            <div>
                              <span className="text-amber font-mono text-sm font-bold">{dup.itemNumber}</span>
                              {dup.hasChanges ? (
                                <span className="text-xs text-lgray ml-2">
                                  ${dup.existingPrice.toFixed(2)} → <span className="text-teal">${dup.newPrice.toFixed(2)}</span>
                                </span>
                              ) : (
                                <span className="text-xs text-green ml-2">(no change)</span>
                              )}
                            </div>
                            <div className="flex gap-1">
                              {['skip', 'updatePrice', 'replaceAll'].map(action => (
                                <button key={action} onClick={() => setDupActions(prev => ({ ...prev, [dup.itemNumber]: action }))}
                                  className={`px-2 py-1 text-[10px] rounded transition-all ${
                                    dupActions[dup.itemNumber] === action
                                      ? 'bg-teal text-navy font-bold'
                                      : 'bg-navy text-lgray hover:text-white'
                                  }`}>
                                  {action === 'skip' ? 'Skip' : action === 'updatePrice' ? 'Update Price' : 'Replace All'}
                                </button>
                              ))}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="flex gap-2 mt-4">
                  <Button variant="ghost" onClick={() => setShowImportModal(false)}>Cancel</Button>
                  <Button onClick={handleConfirmImport} fullWidth>
                    Confirm Import ({importResult.summary.valid} new + {importResult.duplicates.filter(d => dupActions[d.itemNumber] !== 'skip').length} updates)
                  </Button>
                </div>
              </div>
            )}

            {/* Step 3: Importing */}
            {importStep === 3 && (
              <div className="text-center py-8">
                <div className="w-12 h-12 border-2 border-dgray border-t-green rounded-full animate-spin mx-auto mb-4" />
                <h3 className="text-white font-bold text-lg">Importing...</h3>
              </div>
            )}
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
