import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Form, Input, InputNumber, Button, Card, Typography, message, Modal, Space, Divider } from 'antd';
import { type Kamer } from '../types/Kamer';
import ControlsAdmin from './ControlsAdmin'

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
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['kamers', verdiepingId] });
      message.success('Kamer toegevoegd');
    },
  });

  const updateMutation = useMutation({
    mutationFn: updateKamer,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['kamers', verdiepingId] });
      message.success('Kamer bijgewerkt');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: deleteKamer,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['kamers', verdiepingId] });
      message.success('Kamer verwijderd');
    },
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

  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [modalKamer, setModalKamer] = useState<Kamer | null>(null);

  if (isLoading) return <Typography.Text>Loading...</Typography.Text>;

  return (
    <div>
      <Typography.Title level={4}>Kamers beheren voor deze verdieping</Typography.Title>
      <Form
        layout="inline"
        onFinish={() => {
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
        style={{ marginBottom: 16 }}
      >
        <Form.Item label="Naam">
          <Input
            placeholder="Naam"
            value={form.naam}
            required
            onChange={e => setForm(f => ({ ...f, naam: e.target.value }))}
          />
        </Form.Item>
        <Form.Item label="Breedte">
          <InputNumber
            placeholder="Breedte"
            value={form.width}
            min={1}
            max={verdiepingWidth}
            onChange={value => setForm(f => ({ ...f, width: value ?? 100 }))}
          />
        </Form.Item>
        <Form.Item label="Hoogte">
          <InputNumber
            placeholder="Hoogte"
            value={form.height}
            min={1}
            max={verdiepingHeight}
            onChange={value => setForm(f => ({ ...f, height: value ?? 100 }))}
          />
        </Form.Item>
        <Form.Item label="Positie (X)">
          <InputNumber
            placeholder="X"
            value={form.x}
            min={0}
            max={verdiepingWidth}
            onChange={value => setForm(f => ({ ...f, x: value ?? 0 }))}
          />
        </Form.Item>
        <Form.Item label="Positie (Y)">
          <InputNumber
            placeholder="Y"
            value={form.y}
            min={0}
            max={verdiepingHeight}
            onChange={value => setForm(f => ({ ...f, y: value ?? 0 }))}
          />
        </Form.Item>
        <Form.Item label="Omschrijving">
          <Input
            placeholder="Omschrijving"
            value={form.omschrijving}
            onChange={e => setForm(f => ({ ...f, omschrijving: e.target.value }))}
          />
        </Form.Item>
        <Form.Item>
          <Space>
            <Button type="primary" htmlType="submit">
              {editId ? 'Opslaan' : 'Toevoegen'}
            </Button>
            {editId && (
              <Button onClick={() => setEditId(null)}>Annuleren</Button>
            )}
          </Space>
        </Form.Item>
      </Form>
      <Divider />
      <div style={{
        display: 'flex',
        gap: 16,
        overflowX: 'auto',
        padding: '16px 0'
      }}>
        {kamers?.map(k => (
          <Card
            key={k.id}
            hoverable
            style={{ minWidth: 250, cursor: 'pointer' }}
            onClick={() => {
              setModalKamer(k);
              setModalOpen(true);
            }}
            title={k.naam}
          >
            <Space direction="vertical">
              <span>Afmetingen: {k.width} x {k.height}</span>
              <span>Positie: ({k.x}, {k.y})</span>
              <span>Omschrijving: {k.omschrijving}</span>
              {/* <Divider/>
              <ControlsAdmin kamerId={k.id} /> */}
            </Space>
          </Card>
        ))}
      </div>
      <Modal
        open={modalOpen}
        title={modalKamer?.naam}
        onCancel={() => setModalOpen(false)}
        footer={[
          <Button
            key="edit"
            onClick={() => {
              if (modalKamer) {
                setForm({
                  naam: modalKamer.naam,
                  verdiepingId,
                  x: modalKamer.x,
                  y: modalKamer.y,
                  width: modalKamer.width,
                  height: modalKamer.height,
                  omschrijving: modalKamer.omschrijving || ''
                });
                setEditId(modalKamer.id);
                setModalOpen(false);
              }
            }}
          >
            Bewerken
          </Button>,
          <Button
            key="delete"
            danger
            onClick={() => {
              if (modalKamer) {
                deleteMutation.mutate(modalKamer.id);
                setModalOpen(false);
              }
            }}
          >
            Verwijderen
          </Button>,
          <Button key="close" onClick={() => setModalOpen(false)}>
            Sluiten
          </Button>
        ]}
      >
        {modalKamer && (
          <Space direction="vertical">
            <Typography.Text><strong>Afmetingen:</strong> {modalKamer.width} x {modalKamer.height}</Typography.Text>
            <Typography.Text><strong>Positie:</strong> ({modalKamer.x}, {modalKamer.y})</Typography.Text>
            <Typography.Text><strong>Omschrijving:</strong> {modalKamer.omschrijving}</Typography.Text>
            <Divider />
            <ControlsAdmin kamerId={modalKamer.id} />
          </Space>
        )}
      </Modal>
      <Divider />
      <Typography.Title level={5}>Grondplan (bovenaanzicht)</Typography.Title>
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