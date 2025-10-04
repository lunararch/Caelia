import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { type Verdieping } from '../types/Verdieping';

const API_URL = 'http://localhost:3001/verdiepingen';

type VerdiepingForm = Omit<Verdieping, 'id'>;

interface VerdiepingenAdminProps {
  onChange?: () => void;
}

const fetchVerdiepingen = async (): Promise<Verdieping[]> => {
  const res = await fetch(API_URL);
  return res.json();
};

const addVerdieping = async (data: Omit<Verdieping, 'id'>): Promise<Verdieping> => {
  const res = await fetch(API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  return res.json();
};

const updateVerdieping = async (data: Verdieping): Promise<Verdieping> => {
  const res = await fetch(`${API_URL}/${data.id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  return res.json();
};

const deleteVerdieping = async (id: string): Promise<void> => {
  await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
};

export default function VerdiepingenAdmin({ onChange }: VerdiepingenAdminProps) {
  const queryClient = useQueryClient();
  const { data: verdiepingen, isLoading } = useQuery({
    queryKey: ['verdiepingen'],
    queryFn: fetchVerdiepingen,
  });

  const addMutation = useMutation({
    mutationFn: addVerdieping,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['verdiepingen'] });
      onChange?.();
    },
  });

  const updateMutation = useMutation({
    mutationFn: updateVerdieping,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['verdiepingen'] });
      onChange?.();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: deleteVerdieping,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['verdiepingen'] });
      onChange?.();
    },
  });

  // Form state
  const [form, setForm] = useState<VerdiepingForm>({
    naam: '',
    width: 0,
    height: 0,
    x: 0,
    y: 0,
    omschrijving: ''
  });
  const [editId, setEditId] = useState<string | null>(null);

  if (isLoading) return <div>Loading...</div>;

  return (
    <div>
      <h2>Verdiepingen beheren</h2>
      <form
        onSubmit={e => {
          e.preventDefault();
          if (editId) {
            updateMutation.mutate({ id: editId, ...form });
            setEditId(null);
          } else {
            addMutation.mutate(form);
          }
          setForm({
            naam: '',
            width: 0,
            height: 0,
            x: 0,
            y: 0,
            omschrijving: ''
          });
        }}
      >
        <input
          type="text"
          placeholder="Naam"
          value={form.naam}
          required
          onChange={e => setForm(f => ({ ...f, naam: e.target.value }))}
        />
        <input
          type="number"
          placeholder="Breedte"
          value={form.width}
          required
          onChange={e => setForm(f => ({ ...f, width: Number(e.target.value) }))}
        />
        <input
          type="number"
          placeholder="Hoogte"
          value={form.height}
          required
          onChange={e => setForm(f => ({ ...f, height: Number(e.target.value) }))}
        />
        <input
          type="number"
          placeholder="X-coördinaat"
          value={form.x}
          required
          onChange={e => setForm(f => ({ ...f, x: Number(e.target.value) }))}
        />
        <input
          type="number"
          placeholder="Y-coördinaat"
          value={form.y}
          required
          onChange={e => setForm(f => ({ ...f, y: Number(e.target.value) }))}
        />
        <input
          type="text"
          placeholder="Omschrijving"
          value={form.omschrijving}
          onChange={e => setForm(f => ({ ...f, omschrijving: e.target.value }))}
        />
        <button type="submit">{editId ? 'Opslaan' : 'Toevoegen'}</button>
        {editId && <button type="button" onClick={() => setEditId(null)}>Annuleren</button>}
      </form>
      <ul>
        {verdiepingen?.map(v => (
          <li key={v.id}>
            <strong>{v.naam}</strong> ({v.width} x {v.height})<br />
            Positie: ({v.x}, {v.y})<br />
            Omschrijving: {v.omschrijving}
            <button onClick={() => {
              setForm({
                naam: v.naam,
                width: v.width,
                height: v.height,
                x: v.x,
                y: v.y,
                omschrijving: v.omschrijving || ''
              });
              setEditId(v.id);
            }}>Bewerken</button>
            <button onClick={() => deleteMutation.mutate(v.id)}>Verwijderen</button>
          </li>
        ))}
      </ul>
    </div>
  );
}