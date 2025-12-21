// VirtualizedList.jsx - react-window를 사용한 가상화된 리스트 컴포넌트 (대량의 데이터)
import { memo, useCallback } from 'react';
import * as ReactWindow from 'react-window';
const { FixedSizeList } = ReactWindow;

// 가상화된 리스트 컴포넌트
const VirtualizedList = memo(({ items, itemHeight = 120, height = 600,
    width = '100%', renderItem, overscanCount = 5, className = ''
    }) => {
        // 아이템 렌더러
        const Row = useCallback(({ index, style }) => {
            const item = items[index];
            return (
                <div style={style}>
                    {renderItem(item, index)}
                </div>
            );
        }, [items, renderItem]);
    
        // 아이템이 적을 경우 가상화 없이 일반 렌더링
        if (items.length < 20) {
            return (
                <div className={className}>
                    {items.map((item, index) => (
                        <div key={item.id || index}>
                            {renderItem(item, index)}
                        </div>
                    ))}
                </div>
            );
        }
    
        return (
            <FixedSizeList height={height} itemCount={items.length} itemSize={itemHeight}
                width={width} overscanCount={overscanCount} className={className}>
                {Row}
            </FixedSizeList>
        );
    });

// 가상화된 테이블 행 컴포넌트
const VirtualizedTableRows = memo(({ items, itemHeight = 48, height = 400,
    renderRow, overscanCount = 10,
    }) => {
        // 아이템이 적을 경우 가상화 없이 일반 렌더링
        if (items.length < 50) {
            return (
                <tbody>
                    {items.map((item, index) => renderRow(item, index))}
                </tbody>
            );
        }
        
        const Row = useCallback(({ index, style }) => {
            const item = items[index];
            return (
                <div style={style}>
                    {renderRow(item, index)}
                </div>
            );
        }, [items, renderRow]);
        
        return (
            <tbody>
                <tr>
                    <td colSpan="100%">
                        <FixedSizeList height={height} itemCount={items.length}
                            itemSize={itemHeight} overscanCount={overscanCount}>
                            {Row}
                        </FixedSizeList>
                    </td>
                </tr>
            </tbody>
        );
    });

export { VirtualizedList, VirtualizedTableRows };
export default VirtualizedList;