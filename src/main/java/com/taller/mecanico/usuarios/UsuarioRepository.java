package com.taller.mecanico.usuarios;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public class UsuarioRepository {

    private final JdbcTemplate jdbcTemplate;

    public UsuarioRepository(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    private final RowMapper<Usuario> mapper = (rs, numeroFila) ->
            new Usuario(
                    rs.getLong("id"),
                    rs.getString("nombre_usuario"),
                    rs.getString("email"),
                    rs.getString("password_hash"),
                    Rol.valueOf(rs.getString("rol")),
                    rs.getBoolean("activo"),
                    rs.getTimestamp("fecha_alta").toLocalDateTime()
            );

    public Usuario buscarPorEmail(String email) {

        String sql = "Select * from usuarios where email = ?";

        List<Usuario> usuarios = jdbcTemplate.query(sql, mapper, email);

        if (usuarios.isEmpty()) {
            return null;
        }

        return usuarios.get(0);

    }

    public Usuario buscarPorNombreUsuario(String nombreUsuario) {

        String sql = "SELECT id, nombre_usuario, email, password_hash, rol, activo, fecha_alta FROM usuarios WHERE nombre_usuario = ?";

        List<Usuario> usuarios = jdbcTemplate.query(sql, mapper, nombreUsuario);

        if (usuarios.isEmpty()) {

            return null;
        }
        return usuarios.get(0);
    }

    public void guardar(Usuario usuario) {

        String sql = "insert into usuarios (nombre_usuario, email, password_hash, rol, activo) values(?, ?, ?, ?, ?)";

        jdbcTemplate.update(sql,
                usuario.getNombreUsuario(),
                usuario.getEmail(),
                usuario.getPasswordHash(),
                usuario.getRol().name(),
                usuario.isActivo());
    }


}
