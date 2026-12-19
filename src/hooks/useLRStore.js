import { useState, useEffect } from 'react';
import { defaultLR } from '../data/defaultLR';

const STORAGE_KEY = 'lr_creator_records';

function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
}

function getNextLRNumber(records) {
  const nums = records
    .map(r => r.lrNumber)
    .filter(Boolean)
    .map(n => parseInt(n.replace(/\D/g, ''), 10))
    .filter(n => !isNaN(n));
  const max = nums.length ? Math.max(...nums) : 175050;
  return 'A' + String(max + 1).padStart(6, '0');
}

export function useLRStore() {
  const [records, setRecords] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
  }, [records]);

  function saveRecord(lr) {
    const now = new Date().toISOString();
    if (lr.id) {
      setRecords(r => r.map(x => x.id === lr.id ? { ...lr, updatedAt: now } : x));
      return lr.id;
    } else {
      const id = generateId();
      const newLR = { ...lr, id, createdAt: now, updatedAt: now };
      setRecords(r => [newLR, ...r]);
      return id;
    }
  }

  function deleteRecord(id) {
    setRecords(r => r.filter(x => x.id !== id));
  }

  function getRecord(id) {
    return records.find(x => x.id === id);
  }

  function newDraft() {
    let fieldDefaults = {};
    try { fieldDefaults = JSON.parse(localStorage.getItem('lr_field_defaults') || '{}'); } catch {}
    const currentRecords = (() => {
      try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]'); } catch { return []; }
    })();
    return {
      ...defaultLR,
      lrNumber: getNextLRNumber(currentRecords),
      segment: fieldDefaults.segment || '',
      risk: fieldDefaults.risk || '',
      loadType: fieldDefaults.loadType || '',
      bookingBasis: fieldDefaults.bookingBasis || '',
      gstPayableBy: fieldDefaults.gstPayableBy || '',
    };
  }

  function seedRecords(seedList) {
    const now = new Date().toISOString();
    const seeded = seedList.map((lr, i) => ({
      ...defaultLR,
      ...lr,
      id: generateId() + i,
      createdAt: now,
      updatedAt: now,
    }));
    setRecords(seeded);
  }

  return { records, saveRecord, deleteRecord, getRecord, newDraft, seedRecords };
}
