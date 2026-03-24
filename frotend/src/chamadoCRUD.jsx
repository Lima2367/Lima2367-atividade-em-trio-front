import React, { useEffect, useState } from 'react';
import { Container, TextField, Button, Paper, MenuItem } from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';

function ChamadoCRUD() {
  const [chamado, setChamados] = useState([]);
  const [titulo, setTitulo] = useState('');
  const [descricao, setDescricao] = useState('');
  const [status, setStatus] = useState('');
  const [prioridade, setPrioridade] = useState('');
  const [editando, setEditando] = useState(null);

  const API = "http://localhost:8080/api/alunos";

  const prioridades = ['Alta', 'Média', 'Baixa'];
  const statusOpcoes = ['Aberto', 'Em andamento', 'Finalizado'];

  const prioridadeValores = { Alta: 1, Média: 2, Baixa: 3 };

  // LISTAR
  const carregar = () => {
    fetch(API)
      .then(res => res.json())
      .then(data => setChamados(data));
  };

  useEffect(() => carregar(), []);

  // SALVAR COM VALIDAÇÃO
  const salvar = (e) => {
    e.preventDefault();

    // Validação: nenhum campo pode ficar vazio
    if (!titulo || !descricao || !status || !prioridade) {
      alert("Todos os campos são obrigatórios!");
      return; // interrompe o envio
    }

    const chamadoData = { titulo, descricao, status, prioridade };

    if (editando) {
      fetch(`${API}/${editando}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(chamadoData)
      }).then(() => {
        limpar();
        carregar();
      });
    } else {
      fetch(API, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(chamadoData)
      }).then(() => {
        limpar();
        carregar();
      });
    }
  };

  // DELETAR
  const deletar = (id) => {
    if (!window.confirm("Tem certeza que deseja excluir este chamado?")) return;
    fetch(`${API}/${id}`, { method: "DELETE" })
      .then(() => carregar());
  };

  // EDITAR
  const editar = (chamado) => {
    setTitulo(chamado.titulo);
    setDescricao(chamado.descricao);
    setStatus(chamado.status);
    setPrioridade(chamado.prioridade);
    setEditando(chamado.id);
  };

  const limpar = () => {
    setTitulo('');
    setDescricao('');
    setStatus('');
    setPrioridade('');
    setEditando(null);
  };

  // Ordena por prioridade antes de mostrar no DataGrid
  const chamadosOrdenados = [...chamado].sort(
    (a, b) => (prioridadeValores[a.prioridade] || 99) - (prioridadeValores[b.prioridade] || 99)
  );

  // COLUNAS
  const colunas = [
    { field: 'id', headerName: 'ID', width: 90 },
    { field: 'titulo', headerName: 'Titulo', width: 150 },
    { field: 'descricao', headerName: 'Descricao', width: 150 },
    {
      field: 'status',
      headerName: 'Status',
      width: 150,
      editable: true,
      type: 'singleSelect',
      valueOptions: statusOpcoes
    },
    {
      field: 'prioridade',
      headerName: 'Prioridade',
      width: 150,
      editable: true,
      type: 'singleSelect',
      valueOptions: prioridades
    },
    {
      field: 'acoes',
      headerName: 'Ações',
      width: 220,
      renderCell: (params) => (
        <>
          <Button onClick={() => editar(params.row)}>Editar</Button>
          <Button color="error" onClick={() => deletar(params.row.id)}>Excluir</Button>
        </>
      )
    }
  ];

  return (
    <Container>
      <Paper sx={{ p: 3, mt: 3 }}>
        <form onSubmit={salvar}>
          <TextField
            fullWidth
            label="Titulo"
            value={titulo}
            onChange={e => setTitulo(e.target.value)}
          />

          <TextField
            fullWidth
            label="Descricao"
            value={descricao}
            onChange={e => setDescricao(e.target.value)}
            sx={{ mt: 2 }}
          />

          {/* SELECT DE STATUS */}
          <TextField
            select
            fullWidth
            label="Status"
            value={status}
            onChange={e => setStatus(e.target.value)}
            sx={{ mt: 2 }}
          >
            {statusOpcoes.map((s) => (
              <MenuItem key={s} value={s}>{s}</MenuItem>
            ))}
          </TextField>

          {/* SELECT DE PRIORIDADE */}
          <TextField
            select
            fullWidth
            label="Prioridade"
            value={prioridade}
            onChange={e => setPrioridade(e.target.value)}
            sx={{ mt: 2 }}
          >
            {prioridades.map((p) => (
              <MenuItem key={p} value={p}>{p}</MenuItem>
            ))}
          </TextField>

          <Button type="submit" variant="contained" sx={{ mt: 2 }}>
            {editando ? "Atualizar" : "Salvar"}
          </Button>
        </form>
      </Paper>

      <Paper sx={{ height: 400, mt: 3 }}>
        <DataGrid
          rows={chamadosOrdenados}
          columns={colunas}
          getRowId={(row) => row.id}
          editMode="cell"
        />
      </Paper>
    </Container>
  );
}

export default ChamadoCRUD;