import React from 'react';
import { FlatList } from 'react-native';
import { IRequest } from '@/types/product';
import { CardItemRequest } from './cardRequest';

interface Iprops {
  data?: IRequest[];
}

const ScrollViewRequest: React.FC<Iprops> = (props) => {
  return (
    <FlatList
      data={props.data}
      numColumns={1}
      style={{ marginTop: 16 }}
      showsVerticalScrollIndicator={false}
      renderItem={({ item }) => <CardItemRequest item={item} />}
      keyExtractor={(item) => item.id.toString()}
    />
  );
};

export { ScrollViewRequest };
            