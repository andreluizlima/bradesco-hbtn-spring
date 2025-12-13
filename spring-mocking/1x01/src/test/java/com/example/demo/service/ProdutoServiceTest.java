package com.example.demo.service;

import com.example.demo.model.Produto;
import com.example.demo.repository.ProdutoRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.Mockito;
import org.mockito.junit.jupiter.MockitoExtension;


import java.util.Optional;


import static org.junit.jupiter.api.Assertions.*;


@ExtendWith(MockitoExtension.class)
class ProdutoServiceTest {


    @Mock
    private ProdutoRepository produtoRepository;


    @InjectMocks
    private ProdutoService produtoService;


    @Test
    void deveRetornarProdutoQuandoIdExistir() {
        Produto produto = new Produto(1L, "Produto 1", 10.0);
        Mockito.when(produtoRepository.findById(1L)).thenReturn(Optional.of(produto));
        Produto resultado = produtoService.buscarPorId(1L);
        assertEquals(produto, resultado);
        Mockito.verify(produtoRepository, Mockito.times(1)).findById(1L);
    }


    @Test
    void deveLancarExcecaoQuandoProdutoNaoExistir() {
        Mockito.when(produtoRepository.findById(1L)).thenReturn(Optional.empty());
        assertThrows(RuntimeException.class, () -> produtoService.buscarPorId(1L));
        Mockito.verify(produtoRepository, Mockito.times(1)).findById(1L);
    }
}