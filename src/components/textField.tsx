import { Box, Input, InputField, Text } from '@gluestack-ui/themed';
import React from 'react';

interface ITextField {
  value: string;
  setValue: (value: string) => void;
  secureTextEntry?: boolean;
  RightIcon?: React.FC;
  LeftIcon?: React.FC;
  placeholder: string;
  error?: boolean;
  errorMessage?: string;
}

export const TextField: React.FC<ITextField> = (props) => {
  const {
    value,
    setValue,
    RightIcon,
    LeftIcon,
    secureTextEntry,
    placeholder,
    errorMessage,
    error,
  } = props;

  return (
    <Box>
      <Input
        width="100%"
        flexDirection="row"
        justifyContent="center"
        alignItems="center"
        paddingRight={RightIcon ? '$4' : '$0'}
        paddingLeft={LeftIcon ? '$4' : '$0'}
        borderWidth="$1"
      >
        {LeftIcon && <LeftIcon />}
        <InputField
          placeholder={placeholder}
          value={value}
          onChangeText={setValue}
          secureTextEntry={secureTextEntry}
          placeholderTextColor="$textSecondary"
        />
        {RightIcon && <RightIcon />}
      </Input>
      {error && (
        <Text
          marginTop={'$1.5'}
          size="xs"
          marginLeft={'$1'}
          color="$error500"
        >
          {errorMessage}
        </Text>
      )}
    </Box>
  );
};
