import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { type Verdieping } from '../types/Verdieping';
import { Form, Input, InputNumber, Button, Card, Typography, message, Modal, Space } from 'antd';
import { MoreOutlined } from '@ant-design/icons';

const API_URL = 'http://localhost:3001/verdiepingen';

type VerdiepingForm = Omit<Verdieping, 'id'>;

interface VerdiepingenAdminProps {
  onChange?: () => void;
  onSelect?: (verdieping: Verdieping) => void;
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

export default function VerdiepingenAdmin({ onChange, onSelect }: VerdiepingenAdminProps) {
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
      message.success('Verdieping toegevoegd');
    },
  });

  const updateMutation = useMutation({
    mutationFn: updateVerdieping,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['verdiepingen'] });
      onChange?.();
      message.success('Verdieping bijgewerkt');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: deleteVerdieping,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['verdiepingen'] });
      onChange?.();
      message.success('Verdieping verwijderd');
    },
  });

  const [form, setForm] = useState<VerdiepingForm>({
    naam: '',
    width: 0,
    height: 0,
    x: 0,
    y: 0,
    omschrijving: ''
  });
  const [editId, setEditId] = useState<string | null>(null);

  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [modalVerdieping, setModalVerdieping] = useState<Verdieping | null>(null);

  if (isLoading) return <Typography.Text>Loading...</Typography.Text>;

  return (
    <div>
      <Typography.Title level={4}>Verdiepingen beheren</Typography.Title>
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
            width: 0,
            height: 0,
            x: 0,
            y: 0,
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
            min={0}
            onChange={value => setForm(f => ({ ...f, width: value ?? 0 }))}
          />
        </Form.Item>
        <Form.Item label="Hoogte">
          <InputNumber
            placeholder="Hoogte"
            value={form.height}
            min={0}
            onChange={value => setForm(f => ({ ...f, height: value ?? 0 }))}
          />
        </Form.Item>
        {/* <Form.Item label="Positie (X)">
          <InputNumber
            placeholder="X"
            value={form.x}
            min={0}
            onChange={value => setForm(f => ({ ...f, x: value ?? 0 }))}
          />
        </Form.Item>
        <Form.Item label="Positie (Y)">
          <InputNumber
            placeholder="Y"
            value={form.y}
            min={0}
            onChange={value => setForm(f => ({ ...f, y: value ?? 0 }))}
          />
        </Form.Item> */}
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
      <div style={{
        display: 'flex',
        gap: 16,
        overflowX: 'auto',
        padding: '16px 0'
      }}>
        {verdiepingen?.map(v => (
          <Card
            key={v.id}
            hoverable
            style={{ minWidth: 250, cursor: 'pointer' }}
            styles={{ body: {display: 'none'}}}
            onClick={() => {
              if (typeof onSelect === 'function') onSelect(v);
            }}
            title={
              <Space style={{ justifyContent: 'space-between', display: 'flex', width: '100%' }}>
                <span>{v.naam}</span>
                <Button
                  type="text"
                  icon={<MoreOutlined />}
                  onClick={e => {
                    e.stopPropagation();
                    setModalVerdieping(v);
                    setModalOpen(true);
                  }}
                />
              </Space>
            }
          >
            {/* <Space direction="vertical">
              <span>Afmetingen: {v.width} x {v.height}</span>
              <span>Positie: ({v.x}, {v.y})</span>
              <span>Omschrijving: {v.omschrijving}</span>
            </Space> */}
          </Card>
        ))}
      </div>
      <Modal
        open={modalOpen}
        title={modalVerdieping?.naam}
        onCancel={() => setModalOpen(false)}
        footer={[
          <Button
            key="edit"
            onClick={() => {
              if (modalVerdieping) {
                setForm({
                  naam: modalVerdieping.naam,
                  width: modalVerdieping.width,
                  height: modalVerdieping.height,
                  x: modalVerdieping.x,
                  y: modalVerdieping.y,
                  omschrijving: modalVerdieping.omschrijving || ''
                });
                setEditId(modalVerdieping.id);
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
              if (modalVerdieping) {
                deleteMutation.mutate(modalVerdieping.id);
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
        {modalVerdieping && (
          <Space direction="vertical">
            <Typography.Text><strong>Afmetingen:</strong> {modalVerdieping.width} x {modalVerdieping.height}</Typography.Text>
            {/* <Typography.Text><strong>Positie:</strong> ({modalVerdieping.x}, {modalVerdieping.y})</Typography.Text> */}
            <Typography.Text><strong>Omschrijving:</strong> {modalVerdieping.omschrijving}</Typography.Text>
          </Space>
        )}
      </Modal>
    </div>
  );
}