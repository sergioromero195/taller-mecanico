package com.taller.mecanico.clientes;


import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public class ClienteRepository {

    private final JdbcTemplate jdbcTemplate;

    public ClienteRepository(JdbcTemplate jdbcTemplate) {

        this.jdbcTemplate = jdbcTemplate;
    }

    private final RowMapper<Cliente> mapper = (rs, numeroFila) ->
            new Cliente(
                    rs.getLong("id"),
                    rs.getString("nombre"),
                    rs.getString("apellidos"),
                    rs.getString("email"),
                    rs.getString("telefono"),
                    rs.getTimestamp("fecha_alta").toLocalDateTime()
            );

    public List<Cliente> buscarTodos() {
        String sql = "SELECT id, nombre, apellidos, email, telefono, fecha_alta FROM clientes ORDER BY id";

        return jdbcTemplate.query(sql, mapper);

    }

    public void guardar(Cliente cliente) {

        String sql = "INSERT INTO clientes (nombre, apellidos, email, telefono) VALUES (?, ?, ?, ?)";

        jdbcTemplate.update(sql, cliente.getNombre(), cliente.getApellidos(), cliente.getEmail(), cliente.getTelefono());

    }

    public Cliente buscarPorId(Long id) {

        String sql = "SELECT * FROM clientes WHERE id = ?";

        List<Cliente> clientes = jdbcTemplate.query(sql, mapper, id);

        if (clientes.isEmpty()) {

            return null;
        }


        return clientes.get(0);

    }

    public boolean actualizar(Long id, Cliente cliente) {

        String sql = "UPDATE clientes SET nombre = ?, apellidos = ?, email = ?, telefono = ? WHERE id = ?";


        int filas = jdbcTemplate.update(sql, cliente.getNombre(), cliente.getApellidos(), cliente.getEmail(), cliente.getTelefono(), id);

        return filas > 0;

    }

    public boolean eliminar(Long id) {

        String sql = "DELETE FROM clientes WHERE id = ?";

        int filas = jdbcTemplate.update(sql, id);

        return filas > 0;

    }

}
