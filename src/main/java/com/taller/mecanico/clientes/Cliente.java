package com.taller.mecanico.clientes;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;
import java.time.LocalDateTime;

public class Cliente {

    private  Long id;
    @NotBlank(message = "El nombre es obligatorio")
    @Size(max = 80)
    private  String nombre;

    @NotBlank(message = "Los apellidos son obligatorios")
    @Size(max = 120)
    private  String apellidos;

    @Email(message = "El correo no es válido")
    @Size(max = 254)
    private  String email;

    @Size(max = 20)
    private  String telefono;
    private  LocalDateTime fechaAlta;

    public Cliente(){
    }

public Cliente(Long id, String nombre, String apellidos, String email, String telefono, LocalDateTime fechaAlta){
    this.id = id;
    this.nombre = nombre;
    this.apellidos = apellidos;
    this.email = email;
    this.telefono = telefono;
    this.fechaAlta = fechaAlta;
}

    public Long getId() {
        return id;
    }

    public String getNombre() {
        return nombre;
    }

    public String getApellidos() {
        return apellidos;
    }

    public String getEmail() {
        return email;
    }

    public LocalDateTime getFechaAlta() {
        return fechaAlta;
    }

    public String getTelefono() {
        return telefono;
    }

    public void setFechaAlta(LocalDateTime fechaAlta) {
        this.fechaAlta = fechaAlta;
    }

    public void setTelefono(String telefono) {
        this.telefono = telefono;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public void setApellidos(String apellidos) {
        this.apellidos = apellidos;
    }

    public void setNombre(String nombre) {
        this.nombre = nombre;
    }

    public void setId(Long id) {
        this.id = id;
    }
}
