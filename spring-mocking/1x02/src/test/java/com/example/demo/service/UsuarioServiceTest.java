package com.example.demo.service;

import com.example.demo.model.Usuario;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
//import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.Mockito;
import org.mockito.MockitoAnnotations;
//import org.mockito.junit.jupiter.MockitoExtension;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.util.Optional;

import com.example.demo.repository.UsuarioRepository;

//@ExtendWith(MockitoExtension.class)
class UsuarioServiceTest {

    @Mock
    private UsuarioRepository usuarioRepository;

    @InjectMocks
    private UsuarioService usuarioService;

    @BeforeEach
    void setUp() {
        MockitoAnnotations.openMocks(this);
    }

    @Test
    void deveRetornarUsuarioQuandoIdExistir() {
        Usuario usuario = new Usuario(1L, "João", "joao@email.com");
        Mockito.when(usuarioRepository.findById(1L)).thenReturn(Optional.of(usuario));
        Usuario resultado = usuarioService.buscarUsuarioPorId(1L);
        assertEquals(usuario, resultado);
        Mockito.verify(usuarioRepository, Mockito.times(1)).findById(1L);
    }

    @Test
    void deveLancarExcecaoQuandoUsuarioNaoExistir() {
        Mockito.when(usuarioRepository.findById(1L)).thenReturn(Optional.empty());
        assertThrows(RuntimeException.class, () -> usuarioService.buscarUsuarioPorId(1L));
        Mockito.verify(usuarioRepository, Mockito.times(1)).findById(1L);
    }

    @Test
    void deveSalvarUsuarioComSucesso() {
        Usuario usuario = new Usuario(1L, "João", "joao@email.com");
        Mockito.when(usuarioRepository.save(usuario)).thenReturn(usuario);
        Usuario resultado = usuarioService.salvarUsuario(usuario);
        assertEquals(usuario, resultado);
        Mockito.verify(usuarioRepository, Mockito.times(1)).save(usuario);
    }
}