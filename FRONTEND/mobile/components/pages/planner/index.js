import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  useWindowDimensions
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import MainLayout from '../../layout/MainLayout';
import styles from './stylesPlanner';

const movimentacoesExemplo = [
  { id: 1, descricao: 'Salário', data: '12/05/2025', valor: 2500, tipo: 'receita' },
  { id: 2, descricao: 'Supermercado', data: '10/05/2025', valor: 230, tipo: 'despesa' },
  { id: 3, descricao: 'Conta de Luz', data: '08/05/2025', valor: 120, tipo: 'despesa' },
  { id: 4, descricao: 'Freelance', data: '05/05/2025', valor: 700, tipo: 'receita' },
  { id: 5, descricao: 'Combustível', data: '02/05/2025', valor: 200, tipo: 'despesa' },
  { id: 6, descricao: 'Internet', data: '01/05/2025', valor: 200, tipo: 'despesa' },
];

const moeda = (valor) =>
  valor.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  });

export default function Planner({ navigation }) {
  const [movimentacoes] = useState(movimentacoesExemplo);
  const { width } = useWindowDimensions();

  const telaGrande = width >= 850;
  const telaPequena = width < 380;

  const receitas = movimentacoes
    .filter(item => item.tipo === 'receita')
    .reduce((total, item) => total + item.valor, 0);

  const despesas = movimentacoes
    .filter(item => item.tipo === 'despesa')
    .reduce((total, item) => total + item.valor, 0);

  const saldo = receitas - despesas;
  const maiorValor = Math.max(receitas, despesas, 1);

  return (
    <MainLayout
      navigation={navigation}
      paginaAtual="Planner"
      titulo="Οἰκονομία"
      subtitulo="Planejamento Financeiro"
    >
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.conteudo}
        showsVerticalScrollIndicator={false}
      >
        <View style={[
          styles.resumo,
          telaGrande && styles.resumoDesktop
        ]}>
          <View style={styles.cardSaldo}>
            <Ionicons
              name="wallet-outline"
              size={26}
              color="#D4B16A"
            />
            <Text style={styles.labelSaldo}>Saldo Total</Text>
            <Text style={styles.valorSaldo}>{moeda(saldo)}</Text>
          </View>

          <View style={[
            styles.linhaCards,
            telaPequena && styles.colunaCards,
            telaGrande && styles.cardsDesktop
          ]}>
            <View style={styles.cardResumo}>
              <Ionicons
                name="trending-up-outline"
                size={24}
                color="#79C99E"
              />
              <Text style={styles.labelCard}>Receitas</Text>
              <Text style={styles.valorReceita}>
                {moeda(receitas)}
              </Text>
            </View>

            <View style={styles.cardResumo}>
              <Ionicons
                name="trending-down-outline"
                size={24}
                color="#E47C7C"
              />
              <Text style={styles.labelCard}>Despesas</Text>
              <Text style={styles.valorDespesa}>
                {moeda(despesas)}
              </Text>
            </View>
          </View>
        </View>

        <View style={[
          styles.painel,
          telaGrande && styles.painelDesktop
        ]}>
          <View style={styles.colunaPainel}>
            <Text style={styles.tituloSecao}>
              Resumo do Mês
            </Text>

            <View style={styles.cardGrafico}>
              <Text style={styles.labelGrafico}>Receitas</Text>

              <View style={styles.trilha}>
                <View style={[
                  styles.barraReceita,
                  { width: `${receitas / maiorValor * 100}%` }
                ]} />
              </View>

              <Text style={styles.valorReceita}>
                {moeda(receitas)}
              </Text>

              <Text style={[
                styles.labelGrafico,
                styles.espacoGrafico
              ]}>
                Despesas
              </Text>

              <View style={styles.trilha}>
                <View style={[
                  styles.barraDespesa,
                  { width: `${despesas / maiorValor * 100}%` }
                ]} />
              </View>

              <Text style={styles.valorDespesa}>
                {moeda(despesas)}
              </Text>
            </View>

            <Text style={styles.tituloSecao}>
              Ações Rápidas
            </Text>

            <View style={[
              styles.linhaCards,
              telaPequena && styles.colunaCards
            ]}>
              <TouchableOpacity
                style={styles.botaoAcao}
                activeOpacity={0.7}
                onPress={() => {}}
              >
                <Ionicons
                  name="add-circle-outline"
                  size={21}
                  color="#D4B16A"
                />
                <Text style={styles.textoBotao}>Receita</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.botaoAcao}
                activeOpacity={0.7}
                onPress={() => {}}
              >
                <Ionicons
                  name="remove-circle-outline"
                  size={21}
                  color="#D4B16A"
                />
                <Text style={styles.textoBotao}>Despesa</Text>
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.colunaPainel}>
            <Text style={styles.tituloSecao}>
              Últimas Movimentações
            </Text>

            <View style={styles.cardHistorico}>
              {movimentacoes.map(item => (
                <View
                  key={item.id}
                  style={styles.movimentacao}
                >
                  <View style={styles.iconeMovimentacao}>
                    <Ionicons
                      name={
                        item.tipo === 'receita'
                          ? 'arrow-down-outline'
                          : 'arrow-up-outline'
                      }
                      size={20}
                      color={
                        item.tipo === 'receita'
                          ? '#79C99E'
                          : '#E47C7C'
                      }
                    />
                  </View>

                  <View style={styles.detalhesMovimentacao}>
                    <Text style={styles.descricao}>
                      {item.descricao}
                    </Text>
                    <Text style={styles.data}>
                      {item.data}
                    </Text>
                  </View>

                  <Text style={
                    item.tipo === 'receita'
                      ? styles.valorReceita
                      : styles.valorDespesa
                  }>
                    {item.tipo === 'receita' ? '+' : '-'}
                    {' '}{moeda(item.valor)}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        </View>
      </ScrollView>
    </MainLayout>
  );
}