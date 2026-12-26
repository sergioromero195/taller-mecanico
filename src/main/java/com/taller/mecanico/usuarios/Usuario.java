package com.taller.mecanico.usuarios;

import java.time.LocalDateTime;

public class Usuario {

    private Long id;
    private String nombreUsuario;
    private String email;
    private String passwordHash;
    private Rol rol;
    private boolean activo;
    private LocalDateTime fechaAlta;


    public Usuario(Long id, String nombreUsuario, String email,
                   String passwordHash, Rol rol, boolean activo,
                   LocalDateTime fechaAlta) {
        this.id = id;
        this.nombreUsuario = nombreUsuario;
        this.email = email;
        this.passwordHash = passwordHash;
        this.rol = rol;
        this.activo = activo;
        this.fechaAlta = fechaAlta;
    }

    public Long getId() {
        return id;
    }

    public String getNombreUsuario() {
        return nombreUsuario;
    }

    public String getEmail() {
        return email;
    }

    public String getPasswordHash() {
        return passwordHash;
    }

    public Rol getRol() {
        return rol;
    }

    public boolean isActivo() {
        return activo;
    }

    public LocalDateTime getFechaAlta() {
        return fechaAlta;
    }

}
