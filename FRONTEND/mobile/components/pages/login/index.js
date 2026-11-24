import {  Image,  Text,  View,  TextInput,  TouchableOpacity,  Button} from 'react-native';
import styles from './stylesLogin';
import { useNavigation } from '@react-navigation/native';


export default function Login() {

  const navigation = useNavigation();


  return (
    <View style={styles.container}>

      <View style={styles.formContainer}>

        <Image
          style={styles.logo}
          source={require('../../../assets/logoMinimal.png')}
        />

        <View style={styles.containerInputs}>

          <TextInput
            style={styles.input}
            placeholder="Digite seu email:"
            placeholderTextColor="#fff"
          />

          <TextInput
            style={styles.input}
            placeholder="Digite sua senha:"
            placeholderTextColor="#fff"
          />

        </View>

        <TouchableOpacity>
          <Text style={styles.esqueceuSenha}>
            Esqueceu sua senha?
          </Text>
        </TouchableOpacity>

        <TouchableOpacity>
          <Text style={styles.cadastro}>
            Cadastre-se
          </Text>
        </TouchableOpacity>


        <View style={styles.viewBotao}>
          <Button
          color="#4A4540"
          title="Login"
          onPress={() => navigation.replace('Home')}/>
          
        </View>

      </View>

    </View>
  );
};