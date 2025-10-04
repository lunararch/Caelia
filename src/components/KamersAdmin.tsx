import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { type Kamer } from '../types/Kamer';

const API_URL = 'http://localhost:3001/kamers';

type KamerForm = Omit<Kamer, 'id'>;

interface KamersAdminProps {
  verdiepingId: string;
  verdiepingWidth: number;
  verdiepingHeight: number;
}

const fetchKamers = async (verdiepingId: string): Promise<Kamer[]> => {
  const res = await fetch(`${API_URL}?verdiepingId=${verdiepingId}`);
  return res.json();
};

const addKamer = async (data: KamerForm): Promise<Kamer> => {
  const res = await fetch(API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  return res.json();
};

const updateKamer = async (data: Kamer): Promise<Kamer> => {
  const res = await fetch(`${API_URL}/${data.id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  return res.json();
};

const deleteKamer = async (id: string): Promise<void> => {
  await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
};

export default function KamersAdmin({ verdiepingId, verdiepingWidth, verdiepingHeight }: KamersAdminProps) {
  const queryClient = useQueryClient();
  const { data: kamers, isLoading } = useQuery({
    queryKey: ['kamers', verdiepingId],
    queryFn: () => fetchKamers(verdiepingId),
  });

  const addMutation = useMutation({
    mutationFn: addKamer,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['kamers', verdiepingId] }),
  });

  const updateMutation = useMutation({
    mutationFn: updateKamer,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['kamers', verdiepingId] }),
  });

  const deleteMutation = useMutation({
    mutationFn: deleteKamer,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['kamers', verdiepingId] }),
  });

  const [form, setForm] = useState<KamerForm>({
    naam: '',
    verdiepingId,
    x: 0,
    y: 0,
    width: 100,
    height: 100,
    omschrijving: ''
  });

  useEffect(() => {
    setForm(f => ({ ...f, verdiepingId }));
  }, [verdiepingId]);

  const [editId, setEditId] = useState<string | null>(null);

  if (isLoading) return <div>Loading...</div>;

  return (
    <div>
      <h3>Kamers beheren voor deze verdieping</h3>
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
            verdiepingId,
            x: 0,
            y: 0,
            width: 100,
            height: 100,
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
          placeholder="X-coördinaat"
          value={form.x}
          required
          min={0}
          max={verdiepingWidth}
          onChange={e => setForm(f => ({ ...f, x: Number(e.target.value) }))}
        />
        <input
          type="number"
          placeholder="Y-coördinaat"
          value={form.y}
          required
          min={0}
          max={verdiepingHeight}
          onChange={e => setForm(f => ({ ...f, y: Number(e.target.value) }))}
        />
        <input
          type="number"
          placeholder="Breedte"
          value={form.width}
          required
          min={1}
          max={verdiepingWidth}
          onChange={e => setForm(f => ({ ...f, width: Number(e.target.value) }))}
        />
        <input
          type="number"
          placeholder="Hoogte"
          value={form.height}
          required
          min={1}
          max={verdiepingHeight}
          onChange={e => setForm(f => ({ ...f, height: Number(e.target.value) }))}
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
        {kamers?.map(k => (
          <li key={k.id}>
            <strong>{k.naam}</strong> ({k.width} x {k.height})<br />
            Positie: ({k.x}, {k.y})<br />
            Omschrijving: {k.omschrijving}
            <button onClick={() => {
              setForm({
                naam: k.naam,
                verdiepingId,
                x: k.x,
                y: k.y,
                width: k.width,
                height: k.height,
                omschrijving: k.omschrijving || ''
              });
              setEditId(k.id);
            }}>Bewerken</button>
            <button onClick={() => deleteMutation.mutate(k.id)}>Verwijderen</button>
          </li>
        ))}
      </ul>
      <h4>Grondplan (bovenaanzicht)</h4>
      <svg width={verdiepingWidth} height={verdiepingHeight} style={{ border: '1px solid #ccc' }}>
        {kamers?.map(k => (
          <rect
            key={k.id}
            x={k.x}
            y={k.y}
            width={k.width}
            height={k.height}
            fill="lightblue"
            stroke="black"
          >
            <title>{k.naam}</title>
          </rect>
        ))}
      </svg>
    </div>
  );
}