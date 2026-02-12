import { _decorator, Component, instantiate, isValid, macro, math, Node, ScrollView, UITransform, Widget } from 'cc';
const { ccclass, property } = _decorator;

export type UpdateItem = (itemData: any, itemNode: Node, index?: number, total?: number) => void;

@ccclass('CLoopScroll')
export class CLoopScroll extends Component {

    @property(ScrollView)
    scrollView: ScrollView;
    @property(Node)
    item: Node;
    // @property({ type: String, displayName: '响应事件脚本名', tooltip: '响应事件脚本名', serializable: true })
    // jsScriptName = '';
    @property({ type: Number, displayName: '方向 1:代表竖屏 其他:代表横屏', tooltip: '方向 1:代表竖屏 其他:代表横屏', serializable: true })
    direction = 1;
    @property({ type: Number, displayName: '实际创建的项数量', tooltip: '实际创建的项数量', serializable: true })
    spawnCount = 10;
    @property({ type: Number, displayName: '纵向间隔', tooltip: '纵向间隔', serializable: true })
    spacingY = 0;
    @property({ type: Number, displayName: '横向间隔', tooltip: '横向间隔', serializable: true })
    spacingX = 0
    @property({ type: Number, displayName: '纵向布局时的列数', tooltip: '纵向布局时的列数', serializable: true })
    colNum = 1;
    @property({ type: Number, displayName: '横向布局时的行数', tooltip: '横向布局时的行数', serializable: true })
    rowNum = 1;
    @property({ type: Number, visible: false })
    itemHeight = 0;
    @property({ type: Number, visible: false })
    itemWidth = 0;

    @property({ type: Number, displayName: '容器上内边距', tooltip: 'padding top' })
    paddingTop = 0;

    @property({ type: Number, displayName: '容器下内边距', tooltip: 'padding bottom' })
    paddingBottom = 0;


    @property({ type: Number, displayName: '列表渲染方法', tooltip: '0 : 从上到下 1：从下到上' })
    dirType = 0;

    initialled = false;
    DirectionVertical = 1;
    // obj = null;
    dataList = [];
    totalCount = 0;
    itemList: Node[] = [];
    content: Node = null;
    updateTimer = 0;
    updateInterval = 0.05;
    lastContentPosY = 0;
    lastContentPosX = 0;
    lastContentPosyPageLoad = 0;
    bufferZoneY = 0;
    bufferZoneX = 0;
    callBack = null;
    _updateItem: UpdateItem;

    protected start(): void {
        // this.scrollView.node.on('scrolling', this.scrolling, this);
    }

    update() {
        this.scrolling();
    }

    /**
     * 仅调用一次
     * @param data 列表数据
     */
    init(data: any) {
        if (this.initialled) {
            return;
        }
        this.item.removeFromParent();
        this.DirectionVertical = 1; //1為豎屏 其他為橫屏
        this.initialled = false;
        // this.obj = obj;
        this.dataList = data || [];
        this.totalCount = this.dataList.length;
        this.itemList = [];// 存储实际创建的项数组
        this.itemWidth = this.item.getComponent(UITransform).width;
        this.itemHeight = this.item.getComponent(UITransform).height;
        this.content = this.scrollView.content;
        this.updateTimer = 0;
        this.updateInterval = 0.05;
        this.lastContentPosY = 0; // 使用这个变量来判断滚动操作是向上还是向下
        this.lastContentPosX = 0;
        this.lastContentPosyPageLoad = 0; //这个属性是特殊场景上用，加载更多的最后恢复的位置（在上拉过程中会重置lastContentPosY，所有不准确）
        // 设定缓冲矩形的大小为实际创建项的高度累加，当某项超出缓冲矩形时，则更新该项的显示内容
        this.bufferZoneY = Math.ceil(this.spawnCount / this.colNum) * (this.itemHeight + this.spacingY) / 2;
        // 设定缓冲矩形的大小为实际创建项的宽度累加，当某项超出缓冲矩形时，则更新该项的显示内容
        this.bufferZoneX = Math.ceil(this.spawnCount / this.rowNum) * (this.itemWidth + this.spacingX) / 2;
        this.initialize();
        this.initialled = true;
        this.callBack = null;
        // this._updateItem = null;
    }

    setUpdateItem(updateItem: UpdateItem) {
        this._updateItem = updateItem;
    }

    // removeAllItems() {
    //     for (const key in this.itemList) {
    //         if (this.itemList[key]) {
    //             this.itemList[key] = null;
    //         }
    //     }
    //     this.itemList = [];
    //     if (this.content) {
    //         this.content.removeAllChildren();
    //     }
    // }

    // 列表初始化
    initialize() {
        // 获取整个列表的高度
        if (this.direction == this.DirectionVertical) {
            this.content.getComponent(UITransform).height = Math.ceil(this.totalCount / this.colNum) * (this.itemHeight + this.spacingY) + this.spacingY + this.paddingTop + Math.abs(this.paddingBottom);
            for (let i = 0; i < this.spawnCount; ++i) { // spawn items, we only need to do this once
                let item = instantiate(this.item);
                this.content.addChild(item);
                item.active = true;
                //设置该item的坐标（注意父节点content的Anchor坐标是(0.5, 1)，所以item的y坐标总是负值）
                let row = Math.floor(i / this.colNum);
                let col = i % this.colNum;
                let x = (this.itemWidth + this.spacingX) * (-(this.colNum - 1) * 0.5 + col);
                let y = 0;
                if (this.dirType == 0) {
                    y = -this.itemHeight * (0.5 + row) - this.spacingY * (row + 1) - this.paddingTop
                } else {
                    y = this.itemHeight * (0.5 + row) + this.spacingY * (row + 1) - this.paddingBottom
                }
                item.setPosition(x, y);
                // let script: any = item.getComponent(this.jsScriptName);
                // script.index = i;
                item.name = i.toString();
                item.active = !!this.dataList[i];
                if (item.active) {
                    this._updateItem(this.dataList[i], item, i, this.dataList.length);
                }
                this.itemList.push(item);
            }
        } else {
            this.content.getComponent(UITransform).width = Math.ceil(this.totalCount / this.rowNum) * (this.itemWidth + this.spacingX) + this.spacingX;
            for (let i = 0; i < this.spawnCount; ++i) { // spawn items, we only need to do this once
                let item = instantiate(this.item);
                this.content.addChild(item);
                item.active = true;
                // 设置该item的坐标（注意父节点content的Anchor坐标是(0, 0.5)，所以item的x坐标总是正值）
                let col = Math.floor(i / this.rowNum);
                let row = i % this.rowNum;
                let y = (this.itemHeight + this.spacingY) * ((this.rowNum - 1) * 0.5 - row);
                item.setPosition(this.itemWidth * (0.5 + col) + this.spacingX * (col + 1), y);
                // let script: any = item.getComponent(this.jsScriptName)
                // script.index = i;
                item.name = i.toString();
                item.active = !!this.dataList[i];
                if (item.active) {
                    this._updateItem(this.dataList[i], item, i, this.dataList.length);
                }
                this.itemList.push(item);
            }
        }

    }

    // 返回item在ScrollView空间的坐标值
    getPositionInView(item) {
        if (isValid(item) && isValid(item.parent)) {
            let worldPos = item.parent.getComponent(UITransform).convertToWorldSpaceAR(item.position);
            let viewPos = this.scrollView.node.getComponent(UITransform).convertToNodeSpaceAR(worldPos);
            return viewPos;
        }
    }

    // 每帧调用一次。根据滚动位置动态更新item的坐标和显示(所以spawnCount可以比totalCount少很多)
    scrolling() {
        if (!this.initialled) {
            return;
        }
        //this.updateTimer += dt;
        // if (this.updateTimer < this.updateInterval || (this.itemList && this.itemList.length <= 0)) {
        //     return; // 我们不需要每帧都做计算
        // }
        // this.updateTimer = 0;
        let items: Node[] = this.itemList;
        if (this.direction == this.DirectionVertical) {
            // 如果当前content的y坐标小于上次记录值，则代表往下滚动，否则往上。
            let isDown = this.content.position.y < this.lastContentPosY;
            let stateNum;
            if (this.content.position.y < this.lastContentPosY) {
                stateNum = 0
            } else if (this.content.position.y > this.lastContentPosY) {
                stateNum = 1;
            } else {
                stateNum = 2;
            }
            // 实际创建项占了多高（即它们的高度累加）
            let offset = (this.itemHeight + this.spacingY) * Math.ceil(this.spawnCount / this.colNum);
            let newY = 0;
            // console.log("isDown=", isDown, "offset=", offset, "this.bufferZoneY=", this.bufferZoneY);
            //遍历数组，更新item的位置和显示
            if (this.dirType == 0) {
                for (let i = 0; i < items.length; ++i) {
                    let item = items[i];
                    let viewPos = this.getPositionInView(item);
                    if (isDown) {
                        // 提前计算出该item的新的y坐标
                        newY = item.position.y + offset;
                        // 如果往下滚动时item已经超出缓冲矩形，且newY未超出content上边界，
                        // 则更新item的坐标（即上移了一个offset的位置），同时更新item的显示内容
                        if (viewPos.y < -this.bufferZoneY && newY < 0) {
                            item.setPosition(item.position.x, newY);
                            // let itemComp: any = items[i].getComponent(this.jsScriptName);
                            let index = parseInt(item.name) - items.length; // 更新index及数据下标
                            item.name = index.toString();
                            item.active = !!this.dataList[index];
                            console.log('index:' + index);
                            if (item.active) {
                                this._updateItem(this.dataList[index], item, index, this.dataList.length);
                            }
                            // logd('listView content y1：' + this.content.y);
                        }
                    } else {
                        // 提前计算出该item的新的y坐标
                        newY = item.position.y - offset;
                        // 如果往上滚动时item已经超出缓冲矩形，且newY未超出content下边界，
                        // 则更新item的坐标（即下移了一个offset的位置），同时更新item的显示内容
                        if (viewPos.y > this.bufferZoneY && newY > -this.content.getComponent(UITransform).height) {
                            item.setPosition(item.position.x, newY);
                            // let itemComp: any = items[i].getComponent(this.jsScriptName);
                            let index = parseInt(item.name) + items.length; // 更新index及数据下标
                            item.name = index.toString();
                            item.active = !!this.dataList[index];
                            console.log('index:' + index);
                            if (item.active) {
                                this._updateItem(this.dataList[index], item, index, this.dataList.length);
                            }
                            this.lastContentPosyPageLoad = this.content.position.y;
                        }
                    }
                }
            } else {
                // console.log("scrolling!!!!!!");
                for (let i = 0; i < items.length; ++i) {
                    let item = items[i];
                    let viewPos = this.getPositionInView(item);
                    if (isDown) {
                        newY = item.position.y + offset;
                        if (viewPos.y < -this.bufferZoneY && newY > -this.content.getComponent(UITransform).height) {
                            item.setPosition(item.position.x, newY);
                            // let itemComp: any = items[i].getComponent(this.jsScriptName);
                            let index = parseInt(item.name) + items.length; // 更新index及数据下标
                            item.name = index.toString();
                            item.active = !!this.dataList[index];
                            console.log('index:' + index);
                            if (item.active) {
                                this._updateItem(this.dataList[index], item, index, this.dataList.length);
                            }
                        }
                    } else {
                        newY = item.position.y - offset;
                        if (viewPos.y > this.bufferZoneY && newY > 0) {
                            item.setPosition(item.position.x, newY);
                            // let itemComp: any = items[i].getComponent(this.jsScriptName);
                            let index = parseInt(item.name) - items.length; // 更新index及数据下标
                            item.name = index.toString();
                            item.active = !!this.dataList[index];
                            if (item.active) {
                                this._updateItem(this.dataList[index], item, index, this.dataList.length);
                            }
                            this.lastContentPosyPageLoad = this.content.position.y;
                        }
                        //修复在不动的情况下会出现头部不显示的问题
                        else {
                            newY = item.position.y + offset;
                            if (viewPos.y < -this.bufferZoneY && newY > -this.content.getComponent(UITransform).height) {
                                item.setPosition(item.position.x, newY);
                                // let itemComp: any = items[i].getComponent(this.jsScriptName);
                                let index = parseInt(item.name) - items.length; // 更新index及数据下标
                                item.name = index.toString();
                                item.active = !!this.dataList[index];
                                if (item.active) {
                                    this._updateItem(this.dataList[index], item, index, this.dataList.length);
                                }
                            }
                        }
                        // items[i].setSiblingIndex(newY);
                    }
                    // this.updateViewSetSiblingIndex();
                }
                this.updateViewSetSiblingIndex();
            }
            // 更新lastContentPosY和总项数显示
            this.lastContentPosY = this.content.position.y;
        } else {
            // 如果当前content的x坐标小于上次记录值，则代表往左滚动，否则往右。
            let isLeft = this.content.position.x < this.lastContentPosX;
            // 实际创建项占了多高（即它们的宽度累加）
            let offset = (this.itemWidth + this.spacingX) * Math.ceil(this.spawnCount / this.rowNum);
            let newX = 0;
            // 遍历数组，更新item的位置和显示
            for (let i = 0; i < items.length; ++i) {
                let item = items[i];
                let viewPos = this.getPositionInView(item);
                if (isLeft) {
                    // 提前计算出该item的新的y坐标
                    newX = item.position.x + offset;
                    // 如果往左滚动时item已经超出缓冲矩形，且newX未超出content右边界，
                    // 则更新item的坐标（即右移了一个offset的位置），同时更新item的显示内容
                    if (viewPos.x < -this.bufferZoneX && newX < this.content.getComponent(UITransform).width) {
                        item.setPosition(newX, item.position.y);
                        // let itemComp: any = items[i].getComponent(this.jsScriptName);
                        let index = parseInt(item.name) - items.length; // 更新index及数据下标
                        item.name = index.toString();
                        item.active = !!this.dataList[index];
                        if (item.active) {
                            this._updateItem(this.dataList[index], item, index, this.dataList.length);
                        }
                    }
                } else {
                    // 提前计算出该item的新的y坐标
                    newX = item.position.x - offset;
                    // 如果往右滚动时item已经超出缓冲矩形，且newY未超出content左边界，
                    // 则更新item的坐标（即左移了一个offset的位置），同时更新item的显示内容
                    if (viewPos.x > this.bufferZoneX && newX > 0) {
                        item.setPosition(newX, item.position.y);
                        // let itemComp: any = items[i].getComponent(this.jsScriptName);
                        let index = parseInt(item.name) - items.length; // 更新index及数据下标
                        item.name = index.toString();
                        item.active = !!this.dataList[index];
                        if (item.active) {
                            this._updateItem(this.dataList[index], item, index, this.dataList.length);
                        }
                    }
                }
            }
            // 更新lastContentPosY和总项数显示
            this.lastContentPosX = this.content.position.x;
        }

    }

    /**
     * 更新列表内数据
     * @param {*} list 
     * @param {*} isSplitLoad 
     * @param {*} notScrollToTop 
     * @returns 
     */
    updateData(list: any[], isSplitLoad: boolean = false, notScrollToTop: boolean = true, updateList: boolean = true) {
        this.dataList = list;
        let NotScrollToTop = this.dataList && this.dataList.length > this.spawnCount;
        this.scrollView.stopAutoScroll();
        if (isSplitLoad) {
            this.updateDataAndSplitLoad(this.dataList, !notScrollToTop && !NotScrollToTop);
            return;
        } else {
            this.init(list);
            // this.obj = customData;
        }
        // logd('listView content lastContentPosY2：' + this.lastContentPosY);
        if (this.direction == this.DirectionVertical) {
            console.log(notScrollToTop, "NotScrollToTop:", NotScrollToTop);
            this.content.getComponent(UITransform).height = Math.ceil(this.dataList.length / this.colNum) * (this.itemHeight + this.spacingY) + this.spacingY + this.paddingTop + Math.abs(this.paddingBottom);
            if (!notScrollToTop && !NotScrollToTop) this.scrollView.scrollToTop();
            for (let i = 0; i < this.itemList.length; i++) {
                let row = Math.floor(i / this.colNum);
                if (this.dirType == 0) {
                    this.itemList[i].setPosition(this.itemList[i].position.x, -this.itemHeight * (0.5 + row) - this.spacingY * (row + 1) - this.paddingTop);
                } else {
                    this.itemList[i].setPosition(this.itemList[i].position.x, this.itemHeight * (0.5 + row) + this.spacingY * (row + 1) - this.paddingBottom);
                }

                let data = this.dataList[i];
                // let itemComp: any = this.itemList[i].getComponent(this.jsScriptName);
                let item = this.itemList[i]
                item.name = i.toString();
                item.active = !!data;
                if (item.active) {
                    this._updateItem(this.dataList[i], item, i, this.dataList.length);
                }
            }

            //立即刷新
            // this.scrolling();
        } else {
            if (!notScrollToTop && !NotScrollToTop) this.scrollView.scrollToLeft();
            for (let i = 0; i < this.itemList.length; i++) {
                let col = Math.floor(i / this.rowNum);
                this.itemList[i].setPosition(this.itemWidth * (0.5 + col) + this.spacingX * (col + 1), this.itemList[i].position.y);
                // let itemComp: any = this.itemList[i].getComponent(this.jsScriptName);
                let item = this.itemList[i];
                let data = this.dataList[i];
                item.name = i.toString();
                item.active = !!data;
                if (item.active) {
                    this._updateItem(this.dataList[i], item, i, this.dataList.length);
                }
            }
            this.content.getComponent(UITransform).width = Math.ceil(this.dataList.length / this.rowNum) * (this.itemWidth + this.spacingX) + this.spacingX;
        }
    }

    updateDataNoChangeIndex(list) {
        if (!list || list.length <= 0) {
            // this.dataList.content.x = 0;
            return;
        }
        this.dataList = list;
        for (let i = 0; i < this.itemList.length; i++) {
            // let itemComp: any = this.itemList[i].getComponent(this.jsScriptName);
            let item = this.itemList[i];
            let data = this.dataList[parseInt(item.name)];
            item.active = !!data;
            if (item.active) this._updateItem(this.dataList[i], this.itemList[i], i, this.dataList.length);
        }
        this.content.getComponent(UITransform).width = Math.ceil(this.dataList.length / this.rowNum) * (this.itemWidth + this.spacingX) + this.spacingX;
    }

    // 更新列表内数据,分帧加载。
    updateDataAndSplitLoad(list, NotScrollToTop) {
        this.initialled = false;
        this.dataList = list;
        this.scrollView.stopAutoScroll();
        if (this.callBack) {
            this.unschedule(this.callBack);
        }
        if (this.direction == this.DirectionVertical) {
            let i = 0;
            if (NotScrollToTop) this.scrollView.scrollToTop();
            this.content.getComponent(UITransform).height = 0;
            this.callBack = () => {
                if (i >= this.itemList.length || !isValid(this.content)) {
                    this.unschedule(this.callBack);
                    this.callBack = null;
                    this.initialled = true;
                    if (this.content) this.content.getComponent(UITransform).height = Math.ceil(this.dataList.length / this.colNum) * (this.itemHeight + this.spacingY) + this.spacingY + this.paddingTop + Math.abs(this.paddingBottom);
                    return;
                }
                let row = Math.floor(i / this.colNum);
                if (this.dirType == 0) {
                    this.itemList[i].setPosition(this.itemList[i].position.x, -this.itemHeight * (0.5 + row) - this.spacingY * (row + 1) - this.paddingTop);
                } else {
                    this.itemList[i].setPosition(this.itemList[i].position.x, this.itemHeight * (0.5 + row) + this.spacingY * (row + 1) - this.paddingBottom);
                }
                // let itemComp: any = this.itemList[i].getComponent(this.jsScriptName);
                let item = this.itemList[i];
                let data = this.dataList[i];
                item.name = i.toString();
                item.active = !!data;
                if (item.active) {
                    this._updateItem(this.dataList[i], item, i, this.dataList.length);
                }
                i++;
            };
        } else {
            let i = 0;
            this.scrollView.scrollToLeft();
            this.content.getComponent(UITransform).width = 0;
            this.callBack = () => {
                if (i >= this.itemList.length || !isValid(this.content)) {
                    this.unschedule(this.callBack);
                    this.callBack = null;
                    this.initialled = true;
                    if (this.content) this.content.getComponent(UITransform).width = Math.ceil(this.dataList.length / this.rowNum) * (this.itemWidth + this.spacingX) + this.spacingX;
                    return;
                }
                let col = Math.floor(i / this.rowNum);
                this.itemList[i].setPosition(this.itemWidth * (0.5 + col) + this.spacingX * (col + 1), this.itemList[i].position.y);
                // let itemComp: any = this.itemList[i].getComponent(this.jsScriptName);
                let item = this.itemList[i];
                item.name = i.toString();
                let data = this.dataList[i];
                item.active = !!data;
                if (item.active) {
                    this._updateItem(this.dataList[i], item, i, this.dataList.length);
                }
                i++;
            };
        }

        this.schedule(this.callBack, 0.02, macro.REPEAT_FOREVER);
    }

    onDestroy() {
        //clearInterval(this.IntervalId);
    }

    updateViewSetSiblingIndex() {
        let items: Node[] = this.itemList;
        items.sort((a, b) => {
            return a.position.y - b.position.y;
        })
        for (let index = 0; index < items.length; index++) {
            const element = items[index];
            element.setSiblingIndex(index);
        }
    }

    scrollToTaget(idx) {
        if (this.itemList.length == 0 && idx > 3) return;
        let parcent = (idx - 3) / this.dataList.length;
        let startIndex = idx - this.spawnCount / 2;
        let itemList = this.itemList;
        for (let index = 0; index < itemList.length; index++) {
            const element = itemList[index];
            let row = Math.floor(startIndex / this.colNum);
            let pos_y = this.itemHeight * (0.5 + row) + this.spacingY * (row + 1);

            if (this.dirType == 0) {
                pos_y = pos_y - this.paddingTop
            } else {
                pos_y = pos_y + this.paddingBottom
            };

            element.setPosition(element.getPosition().x, pos_y, 0);
            // let itemComp: any = this.itemList[index].getComponent(this.jsScriptName);
            let item = this.itemList[index];
            item.name = startIndex.toString();
            item.active = !!this.dataList[startIndex];
            if (item.active) {
                this._updateItem(this.dataList[startIndex], item, startIndex, this.dataList.length);
            }
            startIndex++;
        }
        this.scrollView.scrollToPercentVertical(parcent, 0.1, false);
    }

    scrollToTagetEx(idx, offset, scrollTime = 0.1) {
        const offset_Idx = idx + (offset > 0 ? offset : 0);
        this.scrollView.getComponent(Widget).updateAlignment();
        let viewHeight = this.scrollView.getComponent(UITransform).height;
        let contentHeight = this.scrollView.content.getComponent(UITransform).height;
        let scrollHeight = contentHeight - viewHeight;
        if (scrollHeight <= 0) return;
        let padding = 0;
        if (this.dirType == 0) {
            padding = this.paddingTop
        }
        else if (this.dirType == 1) {
            padding = this.paddingBottom
        }

        //刷新一下
        this.scrolling();

        const itemHeight = this.item.getComponent(UITransform).height
        let moveHeight = padding + (offset_Idx + 0.5) * itemHeight + offset_Idx * this.spacingY - viewHeight;
        this.scrollView.scrollToPercentVertical(math.clamp01(moveHeight / scrollHeight), scrollTime, false);
    }
}