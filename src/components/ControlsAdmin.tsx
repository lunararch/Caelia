import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { type Control, type ControlType } from '../types/Control';
import { Form, Input, InputNumber, Select, Button, Card, Space, message, Modal, Divider, Typography } from 'antd';

const API_URL = 'http://localhost:3001/controls';

const controlTypes: { value: ControlType; label: string }[] = [
  { value: 'licht', label: 'Licht' },
  { value: 'verwarming', label: 'Verwarming' },
  { value: 'deurslot', label: 'Deurslot' },
  { value: 'audio', label: 'Audio' },
];

const defaultValues: Record<ControlType, any> = {
  licht: { on_off: 'off', brightness: 100 },
  verwarming: { temperature: 16 },
  deurslot: { locked: true },
  audio: { volume: 0, playlist: 'classic' },
};

const playlists = ['classic', 'pop', 'rock', 'jazz'];

const fetchControls = async (kamerId: string): Promise<Control[]> => {
  const res = await fetch(`${API_URL}?kamerId=${kamerId}`);
  return res.json();
};

const addControl = async (data: Omit<Control, 'id'>): Promise<Control> => {
  const res = await fetch(API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  return res.json();
};

const updateControl = async (data: Control): Promise<Control> => {
  const res = await fetch(`${API_URL}/${data.id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  return res.json();
};

const deleteControl = async (id: string): Promise<void> => {
  await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
};

export default function ControlsAdmin({ kamerId }: { kamerId: string }) {
  const queryClient = useQueryClient();
  const [form] = Form.useForm();
  const [editing, setEditing] = useState<Control | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  const { data: controls = [], isLoading } = useQuery({
    queryKey: ['controls', kamerId],
    queryFn: () => fetchControls(kamerId),
    enabled: !!kamerId,
  });

  const addMutation = useMutation({
    mutationFn: addControl,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['controls', kamerId] });
      message.success('Control toegevoegd');
      form.resetFields();
      setModalOpen(false);
    },
    onError: () => message.error('Toevoegen mislukt'),
  });

  const updateMutation = useMutation({
    mutationFn: updateControl,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['controls', kamerId] });
      message.success('Control bijgewerkt');
      form.resetFields();
      setEditing(null);
      setModalOpen(false);
    },
    onError: () => message.error('Bijwerken mislukt'),
  });

  const deleteMutation = useMutation({
    mutationFn: deleteControl,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['controls', kamerId] });
      message.success('Control verwijderd');
      setEditing(null);
      setModalOpen(false);
    },
    onError: () => message.error('Verwijderen mislukt'),
  });

  const openAddModal = (x?: number, y?: number) => {
    form.resetFields();
    form.setFieldsValue({ type: 'licht', x, y });
    setEditing(null);
    setModalOpen(true);
  };

  const openEditModal = (control: Control) => {
    form.setFieldsValue({ ...control, ...control.waarde });
    setEditing(control);
    setModalOpen(true);
  };

  const handleSubmit = (values: any) => {
    const type = values.type as ControlType;
    const upc = values.upc;
    const naam = values.naam;
    const omschrijving = values.omschrijving;
    const x = values.x;
    const y = values.y;

    let defaultWaarde = defaultValues[type];
    let waarde = defaultWaarde;

    if (type === 'licht') {
      waarde = {
        on_off: values.on_off ?? 'off',
        brightness: values.brightness ?? 100,
      };
      defaultWaarde = { ...waarde };
    }
    if (type === 'verwarming') {
      waarde = {
        temperature: values.temperature ?? 16,
      };
      defaultWaarde = { ...waarde };
    }
    if (type === 'deurslot') {
      waarde = {
        locked: values.locked ?? true,
      };
      defaultWaarde = { ...waarde };
    }
    if (type === 'audio') {
      waarde = {
        volume: values.volume ?? 0,
        playlist: values.playlist ?? 'classic',
      };
      defaultWaarde = { ...waarde };
    }

    const payload: Omit<Control, 'id'> = {
      naam,
      type,
      upc,
      kamerId,
      x,
      y,
      omschrijving,
      defaultWaarde,
      waarde,
    };

    if (editing) {
      updateMutation.mutate({ ...editing, ...payload });
    } else {
      addMutation.mutate(payload);
    }
  };

  return (
    <Card title="Domotica controls beheren" style={{ marginTop: 16 }}>
      <Button type="primary" onClick={() => openAddModal()} style={{ marginBottom: 16 }}>
        Control toevoegen
      </Button>
      {isLoading ? (
        <div>Laden...</div>
      ) : (
        <Space direction="vertical" style={{ width: '100%' }}>
          {controls.map(control => (
            <Card
              key={control.id}
              size="small"
              title={`${control.naam} (${control.type})`}
              styles={{ body: {display: 'none'}}}
              extra={
                <Space>
                  <Button size="small" onClick={() => openEditModal(control)}>
                    Bewerken
                  </Button>
                  <Button
                    size="small"
                    danger
                    onClick={() => {
                        if (control) {
                            deleteMutation.mutate(control.id);
                        }
                    }}
                  >
                    Verwijderen
                  </Button>
                </Space>
              }
            >
              {/* <div>UPC: {control.upc}</div>
              <div>Positie: ({control.x}, {control.y})</div>
              <div>Omschrijving: {control.omschrijving}</div>
              <div>
                Waarde:{' '}
                {control.type === 'licht' &&
                  `Aan: ${control.waarde.on_off === 'on' ? 'Ja' : 'Nee'}, Helderheid: ${control.waarde.brightness}%`}
                {control.type === 'verwarming' &&
                  `Temperatuur: ${control.waarde.temperature}°C`}
                {control.type === 'deurslot' &&
                  `Op slot: ${control.waarde.locked ? 'Ja' : 'Nee'}`}
                {control.type === 'audio' &&
                  `Volume: ${control.waarde.volume}, Playlist: ${control.waarde.playlist}`}
              </div> */}
            </Card>
          ))}
        </Space>
      )}

      <Modal
        open={modalOpen}
        title={editing ? 'Control bewerken' : 'Control toevoegen'}
        onCancel={() => {
          setModalOpen(false);
          setEditing(null);
        }}
        footer={null}
        destroyOnClose
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
          initialValues={{
            type: 'licht',
            brightness: 100,
            on_off: 'off',
            temperature: 16,
            locked: true,
            volume: 0,
            playlist: 'classic',
          }}
        >
          <Form.Item name="naam" label="Naam" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="type" label="Type" rules={[{ required: true }]}>
            <Select options={controlTypes} />
          </Form.Item>
          <Form.Item
            name="upc"
            label="UPC code"
            rules={[
              { required: true },
              { len: 13, message: 'UPC moet 13 cijfers zijn' },
              { pattern: /^\d+$/, message: 'Alleen cijfers' },
            ]}
          >
            <Input maxLength={13} />
          </Form.Item>
          <Form.Item name="x" label="X positie" rules={[{ required: true }]}>
            <InputNumber min={0} />
          </Form.Item>
          <Form.Item name="y" label="Y positie" rules={[{ required: true }]}>
            <InputNumber min={0} />
          </Form.Item>
          <Form.Item name="omschrijving" label="Omschrijving">
            <Input />
          </Form.Item>

          {/* Dynamische velden per type */}
          <Form.Item shouldUpdate={(prev, curr) => prev.type !== curr.type}>
            {() => {
              const type = form.getFieldValue('type');
              if (type === 'licht') {
                return (
                  <>
                    <Form.Item name="on_off" label="Aan/Uit" rules={[{ required: true }]}>
                      <Select
                        options={[
                          { value: 'on', label: 'Aan' },
                          { value: 'off', label: 'Uit' },
                        ]}
                      />
                    </Form.Item>
                    <Form.Item name="brightness" label="Helderheid (%)" rules={[{ required: true }]}>
                      <InputNumber min={0} max={100} />
                    </Form.Item>
                  </>
                );
              }
              if (type === 'verwarming') {
                return (
                  <Form.Item name="temperature" label="Temperatuur (°C)" rules={[{ required: true }]}>
                    <InputNumber min={10} max={30} />
                  </Form.Item>
                );
              }
              if (type === 'deurslot') {
                return (
                  <Form.Item name="locked" label="Op slot?" rules={[{ required: true }]}>
                    <Select
                      options={[
                        { value: true, label: 'Ja' },
                        { value: false, label: 'Nee' },
                      ]}
                    />
                  </Form.Item>
                );
              }
              if (type === 'audio') {
                return (
                  <>
                    <Form.Item name="volume" label="Volume" rules={[{ required: true }]}>
                      <InputNumber min={0} max={20} />
                    </Form.Item>
                    <Form.Item name="playlist" label="Playlist" rules={[{ required: true }]}>
                      <Select options={playlists.map(p => ({ value: p, label: p }))} />
                    </Form.Item>
                  </>
                );
              }
              return null;
            }}
          </Form.Item>

          <Form.Item>
            <Button type="primary" htmlType="submit" loading={addMutation.isPending || updateMutation.isPending}>
              {editing ? 'Bijwerken' : 'Toevoegen'}
            </Button>
          </Form.Item>
        </Form>
      </Modal>
    </Card>
  );
}