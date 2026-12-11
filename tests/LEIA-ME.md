# Testes do Multilojas

1. verificar-sintaxe.py: confere o JavaScript de cada tela antes de subir (node --check).
2. banco-conferencia.sql: confere o banco real (estoque da familia, negativo, duplicados). Roda todo dia as 3h59 pelo "Vigia diario"; esperado tudo 0, exceto unidade_com_estoque_quebrado = 1 (OSSO NO 2/3, conhecido).
3. Teste de estoque no banco real (loja teste, desfeito no final): venda do saco, venda do granel, entrada, chamar pai e filho juntos (prova a contagem em dobro), venda maior que o estoque (trava em 0), produto simples. Feito em 10/12/2026: tudo bateu.
4. Antes de cada entrega: rodar 1 e 2; depois testar na loja teste, na ordem teste, Recanto, demais lojas.

Fluxos a testar sempre (roteiro): venda, entrada, saida, troca, cancelamento, transferencia, importacao, exclusao em massa, abrir sem ?loja= e abrir deslogado.
